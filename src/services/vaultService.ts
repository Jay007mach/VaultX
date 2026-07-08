import type { AppSettings, Category, VaultEntry } from "../types";
import { decrypt, deriveKey, encrypt, randomHex } from "../utils/crypto";
import { uid } from "../utils/format";
import { dbClear, dbDelete, dbGet, dbGetAll, dbPut } from "./db";

const VERIFIER_PLAINTEXT = "VAULTX_OK";

export async function isVaultInitialized(): Promise<boolean> {
  return Boolean(await dbGet<string>("meta", "salt"));
}

export async function createVault(masterPassword: string): Promise<string> {
  const salt = randomHex(16);
  const key = deriveKey(masterPassword, salt);
  await dbPut("meta", "salt", salt);
  await dbPut("meta", "verifier", encrypt(VERIFIER_PLAINTEXT, key));
  return key;
}

export async function unlockVault(masterPassword: string): Promise<string | null> {
  const salt = await dbGet<string>("meta", "salt");
  const verifier = await dbGet<string>("meta", "verifier");
  if (!salt || !verifier) return null;
  const key = deriveKey(masterPassword, salt);
  return decrypt(verifier, key) === VERIFIER_PLAINTEXT ? key : null;
}

export async function loadEntries(key: string): Promise<VaultEntry[]> {
  const ciphers = await dbGetAll<string>("entries");
  const entries: VaultEntry[] = [];
  for (const cipher of ciphers) {
    const plain = decrypt(cipher, key);
    if (!plain) continue;
    try {
      entries.push(JSON.parse(plain) as VaultEntry);
    } catch {
      // Skip corrupt records rather than failing the whole vault.
    }
  }
  return entries;
}

export async function persistEntry(entry: VaultEntry, key: string): Promise<void> {
  await dbPut("entries", entry.id, encrypt(JSON.stringify(entry), key));
}

export async function removeEntryRecord(id: string): Promise<void> {
  await dbDelete("entries", id);
}

export async function replaceAllEntries(entries: VaultEntry[], key: string): Promise<void> {
  await dbClear("entries");
  for (const entry of entries) await persistEntry(entry, key);
}

export async function changeMasterPassword(currentPassword: string, newPassword: string): Promise<string | null> {
  const oldKey = await unlockVault(currentPassword);
  if (!oldKey) return null;
  const entries = await loadEntries(oldKey);
  const salt = randomHex(16);
  const newKey = deriveKey(newPassword, salt);
  await dbPut("meta", "salt", salt);
  await dbPut("meta", "verifier", encrypt(VERIFIER_PLAINTEXT, newKey));
  await replaceAllEntries(entries, newKey);
  return newKey;
}

export const DEFAULT_CATEGORIES: Array<Omit<Category, "id">> = [
  { name: "Social", color: "#3b82f6", icon: "globe" },
  { name: "Banking", color: "#10b981", icon: "wallet" },
  { name: "Work", color: "#8b5cf6", icon: "briefcase" },
  { name: "Personal", color: "#f59e0b", icon: "user" },
  { name: "Shopping", color: "#ec4899", icon: "shopping-bag" },
  { name: "Education", color: "#06b6d4", icon: "graduation-cap" },
  { name: "Entertainment", color: "#f43f5e", icon: "clapperboard" },
  { name: "Gaming", color: "#84cc16", icon: "gamepad" },
];

export async function seedDefaultCategories(): Promise<Category[]> {
  const categories = DEFAULT_CATEGORIES.map(c => ({ ...c, id: uid() }));
  for (const category of categories) await dbPut("categories", category.id, category);
  return categories;
}

export async function loadCategories(): Promise<Category[]> {
  return dbGetAll<Category>("categories");
}

export async function persistCategory(category: Category): Promise<void> {
  await dbPut("categories", category.id, category);
}

export async function removeCategoryRecord(id: string): Promise<void> {
  await dbDelete("categories", id);
}

export async function loadSettings(): Promise<AppSettings | undefined> {
  return dbGet<AppSettings>("settings", "app");
}

export async function persistSettings(settings: AppSettings): Promise<void> {
  await dbPut("settings", "app", settings);
}

export async function destroyVault(): Promise<void> {
  for (const store of ["meta", "entries", "categories", "settings"] as const) {
    await dbClear(store);
  }
}

export interface EncryptedBackup {
  format: "vaultx-backup";
  version: 1;
  salt: string;
  data: string;
}

export function buildEncryptedBackup(
  payload: { entries: VaultEntry[]; categories: Category[] },
  password: string,
): EncryptedBackup {
  const salt = randomHex(16);
  const key = deriveKey(password, salt);
  return { format: "vaultx-backup", version: 1, salt, data: encrypt(JSON.stringify(payload), key) };
}

export function decryptBackup(backup: EncryptedBackup, password: string): unknown | null {
  const key = deriveKey(password, backup.salt);
  const plain = decrypt(backup.data, key);
  if (!plain) return null;
  try {
    return JSON.parse(plain);
  } catch {
    return null;
  }
}
