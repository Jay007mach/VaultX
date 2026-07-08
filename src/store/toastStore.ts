import { create } from "zustand";
import type { Toast, ToastType } from "../types";
import { uid } from "../utils/format";

interface ToastState {
  toasts: Toast[];
  show: (message: string, type?: ToastType, options?: { actionLabel?: string; onAction?: () => void; duration?: number }) => void;
  dismiss: (id: string) => void;
}

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],
  show: (message, type = "success", options) => {
    const id = uid();
    set(s => ({
      toasts: [...s.toasts.slice(-3), { id, message, type, actionLabel: options?.actionLabel, onAction: options?.onAction }],
    }));
    window.setTimeout(() => get().dismiss(id), options?.duration ?? 3500);
  },
  dismiss: id => set(s => ({ toasts: s.toasts.filter(t => t.id !== id) })),
}));
