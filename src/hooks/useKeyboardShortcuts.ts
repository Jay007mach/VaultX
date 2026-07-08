import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useVaultStore } from "../store/vaultStore";

export function useKeyboardShortcuts(): void {
  const navigate = useNavigate();
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "k") {
        e.preventDefault();
        navigate("/passwords");
        window.setTimeout(() => document.getElementById("global-search")?.focus(), 50);
      } else if (e.altKey && key === "n") {
        e.preventDefault();
        navigate("/passwords");
        window.setTimeout(() => window.dispatchEvent(new CustomEvent("vaultx:new-entry")), 50);
      } else if (e.altKey && key === "g") {
        e.preventDefault();
        navigate("/generator");
      } else if (e.altKey && key === "l") {
        e.preventDefault();
        useVaultStore.getState().lock();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [navigate]);
}
