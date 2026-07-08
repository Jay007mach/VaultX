export interface VaultEntry {
  id: string;
  name: string;
  url: string;
  username: string;
  email: string;
  password: string;
  notes: string;
  categoryId: string;
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  icon: string;
}

export type Theme = "dark" | "light";
export type Accent = "indigo" | "violet" | "emerald" | "rose" | "amber" | "sky";

export interface AppSettings {
  theme: Theme;
  accent: Accent;
  autoLockMinutes: number;
  autosaveDrafts: boolean;
}

export type VaultStatus = "loading" | "setup" | "locked" | "unlocked";

export interface ActivityItem {
  id: string;
  message: string;
  time: number;
}

export type ToastType = "success" | "error" | "info";

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  actionLabel?: string;
  onAction?: () => void;
}

export type SortKey = "name-asc" | "name-desc" | "newest" | "oldest" | "updated";
