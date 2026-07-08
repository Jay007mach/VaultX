import { create } from "zustand";
import type { Category } from "../types";
import { loadCategories, persistCategory, removeCategoryRecord } from "../services/vaultService";
import { uid } from "../utils/format";
import { useActivityStore } from "./activityStore";
import { useEntryStore } from "./entryStore";

interface CategoryState {
  categories: Category[];
  loaded: boolean;
  load: () => Promise<void>;
  add: (input: Omit<Category, "id">) => Promise<Category>;
  update: (id: string, input: Partial<Omit<Category, "id">>) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  loaded: false,
  load: async () => {
    set({ categories: await loadCategories(), loaded: true });
  },
  add: async input => {
    const category: Category = { ...input, id: uid() };
    await persistCategory(category);
    set(s => ({ categories: [...s.categories, category] }));
    useActivityStore.getState().log(`Created category \"${category.name}\"`);
    return category;
  },
  update: async (id, input) => {
    const existing = get().categories.find(c => c.id === id);
    if (!existing) return;
    const category: Category = { ...existing, ...input, id };
    await persistCategory(category);
    set(s => ({ categories: s.categories.map(c => (c.id === id ? category : c)) }));
    useActivityStore.getState().log(`Updated category \"${category.name}\"`);
  },
  remove: async id => {
    const existing = get().categories.find(c => c.id === id);
    if (!existing) return;
    await removeCategoryRecord(id);
    set(s => ({ categories: s.categories.filter(c => c.id !== id) }));
    const entryStore = useEntryStore.getState();
    const orphaned = entryStore.entries.filter(e => e.categoryId === id);
    for (const entry of orphaned) {
      await entryStore.update(entry.id, { categoryId: "" }, { silent: true });
    }
    useActivityStore.getState().log(`Deleted category \"${existing.name}\"`);
  },
}));
