import { create } from "zustand";
import type { ActivityItem } from "../types";
import { uid } from "../utils/format";

interface ActivityState {
  items: ActivityItem[];
  log: (message: string) => void;
  clear: () => void;
}

export const useActivityStore = create<ActivityState>(set => ({
  items: [],
  log: message => set(s => ({ items: [{ id: uid(), message, time: Date.now() }, ...s.items].slice(0, 20) })),
  clear: () => set({ items: [] }),
}));
