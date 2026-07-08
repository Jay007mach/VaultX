import { z } from "zod";
import { buildEncryptedBackup, decryptBackup, type EncryptedBackup } from "../services/vaultService";
import { useCategoryStore } from "../store/categoryStore";
import { useEntryStore } from "../store/entryStore";
import type { Category, VaultEntry } from "../types";
import { parseCsv, toCsv } from "./csv";
import { downloadFile, readFileAsText, uid } from "./format";

const importedEntrySchema = z.object({
  id: z.string().catch(() => uid()),
  name: z.string().min(1),
  url: z.string().catch(""),
  username: z.string().catch(""),
  email: z.string().catch(""),
  password: z.string().catch(""),
  notes: z.string().catch(""),
  categoryId: z.string().catch(""),
  favorite: z.boolean().catch(false),
  createdAt: z.number().catch(() => Date.now()),
  updatedAt: z.number().catch(() => Date.now()),
});

const importedCategorySchema = z.object({
  id: z.string().catch(() => uid()),
  name: z.string().min(1),
  color: z.string().catch("#64748b"),
  icon: z.string().catch("folder"),
});

export type ParsedImport =
  | { kind: "encrypted"; backup: EncryptedBackup }
  | { kind: "plain"; entries: VaultEntry[]; categories: Category[] }
  | { kind: "error"; message: string };

function sanitize(rawEntries: unknown[], rawCategories: unknown[]): { entries: VaultEntry[]; categories: Category[] } {
  const entries: VaultEntry[] = [];
  for (const raw of rawEntries) {
    const parsed = importedEntrySchema.safeParse(raw);
    if (parsed.success) entries.push(parsed.data);
  }
  const categories: Category[] = [];
  for (const raw of rawCategories) {
    const parsed = importedCategorySchema.safeParse(raw);
    if (parsed.success) categories.push(parsed.data);
  }
  return { entries, categories };
}

function parseCsvImport(text: string): ParsedImport {
  const rows = parseCsv(text);
  if (rows.length < 2) return { kind: "error", message: "CSV file has no data rows." };
  const header = rows[0].map(h => h.trim().toLowerCase());
  const idx = (name: string) => header.indexOf(name);
  if (idx("name") === -1 || idx("password") === -1) {
    return { kind: "error", message: "CSV must include at least 'name' and 'password' columns." };
  }
  const cell = (row: string[], name: string) => {
    const i = idx(name);
    return i === -1 ? "" : (row[i] ?? "").trim();
  };
  const categoryByName = new Map<string, Category>();
  const entries: VaultEntry[] = [];
  const now = Date.now();
  for (const row of rows.slice(1)) {
    const name = cell(row, "name");
    if (!name) continue;
    const categoryName = cell(row, "category");
    let categoryId = "";
    if (categoryName) {
      const key = categoryName.toLowerCase();
      if (!categoryByName.has(key)) {
        categoryByName.set(key, { id: uid(), name: categoryName, color: "#64748b", icon: "folder" });
      }
      categoryId = categoryByName.get(key)!.id;
    }
    entries.push({
      id: uid(),
      name,
      url: cell(row, "url"),
      username: cell(row, "username"),
      email: cell(row, "email"),
      password: cell(row, "password"),
      notes: cell(row, "notes"),
      categoryId,
      favorite: cell(row, "favorite").toLowerCase() === "true",
      createdAt: now,
      updatedAt: now,
    });
  }
  return { kind: "plain", entries, categories: [...categoryByName.values()] };
}

export async function parseImportFile(file: File): Promise<ParsedImport> {
  const text = await readFileAsText(file);
  if (file.name.toLowerCase().endsWith(".csv")) return parseCsvImport(text);
  try {
    const json: unknown = JSON.parse(text);
    if (
      json &&
      typeof json === "object" &&
      (json as EncryptedBackup).format === "vaultx-backup" &&
      typeof (json as EncryptedBackup).salt === "string" &&
      typeof (json as EncryptedBackup).data === "string"
    ) {
      return { kind: "encrypted", backup: json as EncryptedBackup };
    }
    if (Array.isArray(json)) return { kind: "plain", ...sanitize(json, []) };
    if (json && typeof json === "object") {
      const obj = json as { entries?: unknown; categories?: unknown };
      if (Array.isArray(obj.entries)) {
        return { kind: "plain", ...sanitize(obj.entries, Array.isArray(obj.categories) ? obj.categories : []) };
      }
    }
    return {
      kind: "error",
      message: "Unrecognized JSON structure. Expected a VaultX backup or an { entries, categories } object.",
    };
  } catch {
    return { kind: "error", message: "The file is not valid JSON or CSV." };
  }
}

export function decryptImport(
  backup: EncryptedBackup,
  password: string,
): { entries: VaultEntry[]; categories: Category[] } | null {
  const payload = decryptBackup(backup, password);
  if (!payload || typeof payload !== "object") return null;
  const obj = payload as { entries?: unknown; categories?: unknown };
  return sanitize(Array.isArray(obj.entries) ? obj.entries : [], Array.isArray(obj.categories) ? obj.categories : []);
}

export async function applyImport(data: {
  entries: VaultEntry[];
  categories: Category[];
}): Promise<{ entries: number; categories: number }> {
  const idRemap = new Map<string, string>();
  let createdCategories = 0;
  for (const category of data.categories) {
    const current = useCategoryStore.getState().categories;
    const existing = current.find(c => c.name.toLowerCase() === category.name.toLowerCase());
    if (existing) {
      idRemap.set(category.id, existing.id);
    } else {
      const created = await useCategoryStore
        .getState()
        .add({ name: category.name, color: category.color, icon: category.icon });
      idRemap.set(category.id, created.id);
      createdCategories++;
    }
  }
  const validIds = new Set(useCategoryStore.getState().categories.map(c => c.id));
  const entries = data.entries.map(e => ({
    ...e,
    categoryId: idRemap.get(e.categoryId) ?? (validIds.has(e.categoryId) ? e.categoryId : ""),
  }));
  const count = await useEntryStore.getState().importMany(entries);
  return { entries: count, categories: createdCategories };
}

function stamp(): string {
  return new Date().toISOString().slice(0, 10);
}

export function exportEncryptedBackup(password: string): void {
  const payload = {
    entries: useEntryStore.getState().entries,
    categories: useCategoryStore.getState().categories,
  };
  const backup = buildEncryptedBackup(payload, password);
  downloadFile(`vaultx-backup-${stamp()}.json`, JSON.stringify(backup, null, 2), "application/json");
}

export function exportPlainJson(): void {
  const payload = {
    format: "vaultx-plain",
    version: 1,
    entries: useEntryStore.getState().entries,
    categories: useCategoryStore.getState().categories,
  };
  downloadFile(`vaultx-export-${stamp()}.json`, JSON.stringify(payload, null, 2), "application/json");
}

export function exportCsvFile(): void {
  const categories = useCategoryStore.getState().categories;
  const nameOf = (id: string) => categories.find(c => c.id === id)?.name ?? "";
  const rows: string[][] = [["name", "url", "username", "email", "password", "notes", "category", "favorite"]];
  for (const e of useEntryStore.getState().entries) {
    rows.push([e.name, e.url, e.username, e.email, e.password, e.notes, nameOf(e.categoryId), String(e.favorite)]);
  }
  downloadFile(`vaultx-export-${stamp()}.csv`, toCsv(rows), "text/csv");
}
