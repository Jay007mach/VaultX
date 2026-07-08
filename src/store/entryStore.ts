import { create } from "zustand";
import type { VaultEntry } from "../types";
import { loadEntries, persistEntry, removeEntryRecord } from "../services/vaultService";
import { uid } from "../utils/format";
import { useActivityStore } from "./activityStore";
import { useToastStore } from "./toastStore";
import { useVaultStore } from "./vaultStore";

export interface EntryInput {
  name: string;
  url: string;
  username: string;
  email: string;
  password: string;
  notes: string;
  categoryId: string;
  favorite: boolean;
}

interface EntryState {
  entries: VaultEntry[];
  loaded: boolean;
  lastDeleted: VaultEntry | null;
  load: (key: string) => Promise<void>;
  reset: () => void;
  add: (input: EntryInput) => Promise<void>;
  update: (id: string, input: Partial<EntryInput>, options?: { silent?: boolean }) => Promise<void>;
  remove: (id: string) => Promise<void>;
  undoDelete: () => Promise<void>;
  duplicate: (id: string) => Promise<void>;
  toggleFavorite: (id: string) => Promise<void>;
  importMany: (imported: VaultEntry[]) => Promise<number>;
}

function requireKey(): string {
  const key = useVaultStore.getState().key;
  if (!key) throw new Error("Vault is locked");
  return key;
}

export const useEntryStore = create<EntryState>((set, get) => ({
  entries: [],
  loaded: false,
  lastDeleted: null,
  load: async key => {
    set({ entries: await loadEntries(key), loaded: true });
  },
  reset: () => set({ entries: [], loaded: false, lastDeleted: null }),
  add: async input => {
    const key = requireKey();
    const now = Date.now();
    const entry: VaultEntry = { ...input, id: uid(), createdAt: now, updatedAt: now };
    await persistEntry(entry, key);
    set(s => ({ entries: [...s.entries, entry] }));
    useActivityStore.getState().log(`Added \"${entry.name}\"`);
    useToastStore.getState().show(`\"${entry.name}\" added`);
  },
  update: async (id, input, options) => {
    const key = requireKey();
    const existing = get().entries.find(e => e.id === id);
    if (!existing) return;
    const entry: VaultEntry = { ...existing, ...input, id, updatedAt: Date.now() };
    await persistEntry(entry, key);
    set(s => ({ entries: s.entries.map(e => (e.id === id ? entry : e)) }));
    if (!options?.silent) {
      useActivityStore.getState().log(`Updated \"${entry.name}\"`);
      useToastStore.getState().show(`\"${entry.name}\" updated`);
    }
  },
  remove: async id => {
    const entry = get().entries.find(e => e.id === id);
    if (!entry) return;
    await removeEntryRecord(id);
    set(s => ({ entries: s.entries.filter(e => e.id !== id), lastDeleted: entry }));
    useActivityStore.getState().log(`Deleted \"${entry.name}\"`);
    useToastStore.getState().show(`\"${entry.name}\" deleted`, "info", {
      actionLabel: "Undo",
      onAction: () => {
        void get().undoDelete();
      },
      duration: 6000,
    });
  },
  undoDelete: async () => {
    const entry = get().lastDeleted;
    if (!entry) return;
    const key = requireKey();
    await persistEntry(entry, key);
    set(s => ({ entries: [...s.entries, entry], lastDeleted: null }));
    useActivityStore.getState().log(`Restored \"${entry.name}\"`);
    useToastStore.getState().show(`\"${entry.name}\" restored`);
  },
  duplicate: async id => {
    const key = requireKey();
    const existing = get().entries.find(e => e.id === id);
    if (!existing) return;
    const now = Date.now();
    const copy: VaultEntry = {
      ...existing,
      id: uid(),
      name: `${existing.name} (copy)`,
      favorite: false,
      createdAt: now,
      updatedAt: now,
    };
    await persistEntry(copy, key);
    set(s => ({ entries: [...s.entries, copy] }));
    useActivityStore.getState().log(`Duplicated \"${existing.name}\"`);
    useToastStore.getState().show(`\"${existing.name}\" duplicated`);
  },
  toggleFavorite: async id => {
    const key = requireKey();
    const existing = get().entries.find(e => e.id === id);
    if (!existing) return;
    const entry: VaultEntry = { ...existing, favorite: !existing.favorite };
    await persistEntry(entry, key);
    set(s => ({ entries: s.entries.map(e => (e.id === id ? entry : e)) }));
  },
  importMany: async imported => {
    const key = requireKey();
    const existingIds = new Set(get().entries.map(e => e.id));
    const added: VaultEntry[] = [];
    for (const raw of imported) {
      const entry: VaultEntry = { ...raw, id: !raw.id || existingIds.has(raw.id) ? uid() : raw.id };
      existingIds.add(entry.id);
      await persistEntry(entry, key);
      added.push(entry);
    }
    set(s => ({ entries: [...s.entries, ...added] }));
    return added.length;
  },
}));
