import { create } from "zustand";
import type { AppSettings } from "../types";
import { loadSettings, persistSettings } from "../services/vaultService";

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "dark",
  accent: "indigo",
  autoLockMinutes: 5,
  autosaveDrafts: true,
};

interface SettingsState {
  settings: AppSettings;
  loaded: boolean;
  load: () => Promise<void>;
  update: (patch: Partial<AppSettings>) => void;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loaded: false,
  load: async () => {
    const saved = await loadSettings();
    set({ settings: { ...DEFAULT_SETTINGS, ...(saved ?? {}) }, loaded: true });
  },
  update: patch => {
    const settings = { ...get().settings, ...patch };
    set({ settings });
    void persistSettings(settings);
  },
}));
