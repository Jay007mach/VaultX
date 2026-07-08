import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  FolderOpen,
  KeyRound,
  LayoutDashboard,
  Lock,
  Settings,
  ShieldCheck,
  Wand2,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useVaultStore } from "../../store/vaultStore";
import { cn } from "../../utils/format";
import { Button } from "../ui/Button";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/passwords", label: "Passwords", icon: KeyRound },
  { to: "/generator", label: "Generator", icon: Wand2 },
  { to: "/categories", label: "Categories", icon: FolderOpen },
  { to: "/security", label: "Security Center", icon: ShieldCheck },
  { to: "/import-export", label: "Import / Export", icon: ArrowLeftRight },
  { to: "/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const lock = useVaultStore(s => s.lock);
  const nav = (
    <nav aria-label="Main navigation" className="flex h-full flex-col p-4">
      <div className="mb-8 flex items-center gap-3 px-2 pt-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-soft text-white shadow-lg shadow-accent/30">
          <ShieldCheck size={22} />
        </div>
        <div>
          <p className="text-lg font-bold leading-none">VaultX</p>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Local password manager</p>
        </div>
      </div>
      <ul className="flex-1 space-y-1">
        {NAV.map(item => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.to === "/"}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-accent/15 text-accent"
                    : "text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-slate-800/60",
                )
              }
            >
              <item.icon size={18} aria-hidden="true" />
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
      <Button variant="secondary" onClick={lock} className="w-full">
        <Lock size={16} /> Lock vault
      </Button>
    </nav>
  );
  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-white/40 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/60 lg:block">
        {nav}
      </aside>
      <AnimatePresence>
        {open && (
          <div className="lg:hidden">
            <motion.div
              className="fixed inset-0 z-40 bg-slate-950/50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onClose}
              aria-hidden="true"
            />
            <motion.aside
              className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-2xl dark:bg-slate-950"
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
            >
              {nav}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
