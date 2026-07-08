import { create } from "zustand";
import type { VaultStatus } from "../types";
import {
  changeMasterPassword,
  createVault,
  isVaultInitialized,
  seedDefaultCategories,
  unlockVault,
} from "../services/vaultService";
import { useActivityStore } from "./activityStore";
import { useCategoryStore } from "./categoryStore";
import { useEntryStore } from "./entryStore";

interface VaultState {
  status: VaultStatus;
  key: string | null;
  init: () => Promise<void>;
  create: (masterPassword: string) => Promise<void>;
  unlock: (masterPassword: string) => Promise<boolean>;
  lock: () => void;
  changeMaster: (currentPassword: string, newPassword: string) => Promise<boolean>;
}

export const useVaultStore = create<VaultState>((set) => ({
  status: "loading",
  key: null,
  init: async () => {
    set({ status: (await isVaultInitialized()) ? "locked" : "setup" });
  },
  create: async masterPassword => {
    const key = await createVault(masterPassword);
    await seedDefaultCategories();
    set({ status: "unlocked", key });
    await Promise.all([useEntryStore.getState().load(key), useCategoryStore.getState().load()]);
    useActivityStore.getState().log("Vault created");
  },
  unlock: async masterPassword => {
    const key = await unlockVault(masterPassword);
    if (!key) return false;
    set({ status: "unlocked", key });
    await Promise.all([useEntryStore.getState().load(key), useCategoryStore.getState().load()]);
    useActivityStore.getState().log("Vault unlocked");
    return true;
  },
  lock: () => {
    set({ status: "locked", key: null });
    useEntryStore.getState().reset();
    useActivityStore.getState().clear();
  },
  changeMaster: async (currentPassword, newPassword) => {
    const newKey = await changeMasterPassword(currentPassword, newPassword);
    if (!newKey) return false;
    set({ key: newKey });
    useActivityStore.getState().log("Master password changed");
    return true;
  },
}));
