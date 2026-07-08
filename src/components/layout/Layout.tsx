import { motion } from "framer-motion";
import { Lock, Menu, Moon, Sun } from "lucide-react";
import { Suspense, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAutoLock } from "../../hooks/useAutoLock";
import { useKeyboardShortcuts } from "../../hooks/useKeyboardShortcuts";
import { useSettingsStore } from "../../store/settingsStore";
import { useVaultStore } from "../../store/vaultStore";
import { PageSkeleton } from "../ui/Skeleton";
import { Sidebar } from "./Sidebar";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const theme = useSettingsStore(s => s.settings.theme);
  const updateSettings = useSettingsStore(s => s.update);
  const location = useLocation();
  useKeyboardShortcuts();
  useAutoLock();
  return (
    <div className="app-gradient min-h-screen">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-white/40 bg-white/60 px-4 py-3 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 lg:px-8">
          <button
            className="rounded-lg p-2 hover:bg-slate-200/70 dark:hover:bg-slate-800 lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            <Menu size={20} />
          </button>
          <span className="hidden text-xs text-slate-400 dark:text-slate-500 sm:inline">
            Press <kbd className="rounded border border-slate-300 px-1 py-0.5 dark:border-slate-700">Ctrl</kbd>+
            <kbd className="rounded border border-slate-300 px-1 py-0.5 dark:border-slate-700">K</kbd> to search
          </span>
          <div className="flex-1" />
          <button
            onClick={() => updateSettings({ theme: theme === "dark" ? "light" : "dark" })}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => useVaultStore.getState().lock()}
            aria-label="Lock vault"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <Lock size={18} />
          </button>
        </header>
        <main className="mx-auto max-w-6xl p-4 lg:p-8">
          <Suspense fallback={<PageSkeleton />}>
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <Outlet />
            </motion.div>
          </Suspense>
        </main>
      </div>
    </div>
  );
}
