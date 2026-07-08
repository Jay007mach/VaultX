import { useEffect } from "react";
import { useSettingsStore } from "../store/settingsStore";
import { useToastStore } from "../store/toastStore";
import { useVaultStore } from "../store/vaultStore";

const EVENTS = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"] as const;

export function useAutoLock(): void {
  const status = useVaultStore(s => s.status);
  const minutes = useSettingsStore(s => s.settings.autoLockMinutes);
  useEffect(() => {
    if (status !== "unlocked" || minutes <= 0) return;
    let timer = 0;
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        useVaultStore.getState().lock();
        useToastStore.getState().show("Vault locked due to inactivity", "info");
      }, minutes * 60_000);
    };
    for (const event of EVENTS) window.addEventListener(event, reset, { passive: true });
    reset();
    return () => {
      window.clearTimeout(timer);
      for (const event of EVENTS) window.removeEventListener(event, reset);
    };
  }, [status, minutes]);
}
