import { useCallback } from "react";
import { useToastStore } from "../store/toastStore";

export function useClipboard(): (text: string, label: string) => Promise<void> {
  const show = useToastStore(s => s.show);
  return useCallback(
    async (text: string, label: string) => {
      if (!text) {
        show(`Nothing to copy for ${label.toLowerCase()}`, "info");
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        show(`${label} copied to clipboard`);
      } catch {
        show("Clipboard access denied by the browser", "error");
      }
    },
    [show],
  );
}
