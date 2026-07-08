import { lazy, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/layout/Layout";
import { Toasts } from "./components/ui/Toasts";
import { useTheme } from "./hooks/useTheme";
import UnlockPage from "./pages/UnlockPage";
import { useSettingsStore } from "./store/settingsStore";
import { useVaultStore } from "./store/vaultStore";

const DashboardPage = lazy(() => import("./pages/DashboardPage"));
const PasswordsPage = lazy(() => import("./pages/PasswordsPage"));
const GeneratorPage = lazy(() => import("./pages/GeneratorPage"));
const CategoriesPage = lazy(() => import("./pages/CategoriesPage"));
const SecurityPage = lazy(() => import("./pages/SecurityPage"));
const ImportExportPage = lazy(() => import("./pages/ImportExportPage"));
const SettingsPage = lazy(() => import("./pages/SettingsPage"));

export default function App() {
  const status = useVaultStore(s => s.status);
  useEffect(() => {
    void useVaultStore.getState().init();
    void useSettingsStore.getState().load();
  }, []);
  useTheme();

  if (status === "loading") {
    return (
      <div className="app-gradient flex min-h-screen items-center justify-center">
        <div className="glass-card flex items-center gap-3 p-6">
          <div className="h-3 w-3 animate-ping rounded-full bg-accent" aria-hidden="true" />
          <p className="text-sm text-slate-500 dark:text-slate-400">Opening VaultX…</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {status !== "unlocked" ? (
        <UnlockPage />
      ) : (
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<DashboardPage />} />
              <Route path="/passwords" element={<PasswordsPage />} />
              <Route path="/generator" element={<GeneratorPage />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/security" element={<SecurityPage />} />
              <Route path="/import-export" element={<ImportExportPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      )}
      <Toasts />
    </>
  );
}
