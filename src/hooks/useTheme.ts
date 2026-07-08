import { useEffect } from "react";
import { useSettingsStore } from "../store/settingsStore";

export function useTheme(): void {
  const theme = useSettingsStore(s => s.settings.theme);
  const accent = useSettingsStore(s => s.settings.accent);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.setAttribute("data-accent", accent);
  }, [theme, accent]);
}
