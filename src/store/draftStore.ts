import { create } from "zustand";
import type { EntryInput } from "./entryStore";

interface DraftState {
  draft: Partial<EntryInput> | null;
  setDraft: (draft: Partial<EntryInput> | null) => void;
}

export const useDraftStore = create<DraftState>(set => ({
  draft: null,
  setDraft: draft => set({ draft }),
}));
