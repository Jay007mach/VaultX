import { Moon, Sun, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { BackupControls } from "../components/backup/BackupControls";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { Input } from "../components/ui/Input";
import { Select } from "../components/ui/Select";
import { StrengthMeter } from "../components/ui/StrengthMeter";
import { Toggle } from "../components/ui/Toggle";
import { destroyVault } from "../services/vaultService";
import { useSettingsStore } from "../store/settingsStore";
import { useToastStore } from "../store/toastStore";
import { useVaultStore } from "../store/vaultStore";
import type { Accent } from "../types";
import { cn } from "../utils/format";

const ACCENTS: Array<{ id: Accent; hex: string }> = [
  { id: "indigo", hex: "#6366f1" },
  { id: "violet", hex: "#8b5cf6" },
  { id: "emerald", hex: "#10b981" },
  { id: "rose", hex: "#f43f5e" },
  { id: "amber", hex: "#d97706" },
  { id: "sky", hex: "#0ea5e9" },
];

const SHORTCUTS = [
  { keys: "Ctrl / ⌘ + K", action: "Focus search" },
  { keys: "Alt + N", action: "New password entry" },
  { keys: "Alt + G", action: "Open generator" },
  { keys: "Alt + L", action: "Lock vault" },
];

function ChangeMasterForm() {
  const changeMaster = useVaultStore(s => s.changeMaster);
  const show = useToastStore(s => s.show);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ current?: string; next?: string; confirm?: string }>({});
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: typeof errors = {};
    if (!current) nextErrors.current = "Enter your current master password";
    if (next.length < 8) nextErrors.next = "Use at least 8 characters";
    else if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) nextErrors.next = "Include at least one letter and one number";
    if (next !== confirm) nextErrors.confirm = "Passwords do not match";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setBusy(true);
    await new Promise(r => setTimeout(r, 30));
    const ok = await changeMaster(current, next);
    setBusy(false);
    if (ok) {
      show("Master password changed. All entries re-encrypted.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } else {
      setErrors({ current: "Current password is incorrect" });
    }
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <Input
        label="Current master password"
        type="password"
        value={current}
        onChange={e => setCurrent(e.target.value)}
        error={errors.current}
      />
      <Input
        label="New master password"
        type="password"
        value={next}
        onChange={e => setNext(e.target.value)}
        error={errors.next}
      />
      {next && <StrengthMeter password={next} />}
      <Input
        label="Confirm new master password"
        type="password"
        value={confirm}
        onChange={e => setConfirm(e.target.value)}
        error={errors.confirm}
      />
      <Button type="submit" disabled={busy}>
        {busy ? "Re-encrypting vault…" : "Change master password"}
      </Button>
    </form>
  );
}

export default function SettingsPage() {
  const settings = useSettingsStore(s => s.settings);
  const update = useSettingsStore(s => s.update);
  const [confirmWipe, setConfirmWipe] = useState(false);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Personalize and secure your VaultX experience.</p>
      </div>

      <section className="glass-card p-6" aria-labelledby="appearance-heading">
        <h2 id="appearance-heading" className="mb-4 font-semibold">
          Appearance
        </h2>
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">Theme</p>
            <div className="flex gap-2">
              <Button
                variant={settings.theme === "light" ? "primary" : "secondary"}
                size="sm"
                onClick={() => update({ theme: "light" })}
                aria-pressed={settings.theme === "light"}
              >
                <Sun size={15} /> Light
              </Button>
              <Button
                variant={settings.theme === "dark" ? "primary" : "secondary"}
                size="sm"
                onClick={() => update({ theme: "dark" })}
                aria-pressed={settings.theme === "dark"}
              >
                <Moon size={15} /> Dark
              </Button>
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-medium text-slate-600 dark:text-slate-300">Accent color</p>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Accent color">
              {ACCENTS.map(accent => (
                <button
                  key={accent.id}
                  role="radio"
                  aria-checked={settings.accent === accent.id}
                  aria-label={`Accent ${accent.id}`}
                  onClick={() => update({ accent: accent.id })}
                  className={cn(
                    "h-9 w-9 rounded-full transition-transform",
                    settings.accent === accent.id && "scale-110 ring-2 ring-slate-800 ring-offset-2 dark:ring-white",
                  )}
                  style={{ backgroundColor: accent.hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card p-6" aria-labelledby="security-heading">
        <h2 id="security-heading" className="mb-4 font-semibold">
          Security
        </h2>
        <div className="space-y-5">
          <div className="max-w-xs">
            <Select
              label="Auto-lock after inactivity"
              value={String(settings.autoLockMinutes)}
              onChange={e => update({ autoLockMinutes: Number(e.target.value) })}
            >
              <option value="1">1 minute</option>
              <option value="5">5 minutes</option>
              <option value="10">10 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="0">Never</option>
            </Select>
          </div>
          <div>
            <p className="mb-3 text-sm font-medium text-slate-600 dark:text-slate-300">Change master password</p>
            <div className="max-w-md">
              <ChangeMasterForm />
            </div>
          </div>
        </div>
      </section>

      <section className="glass-card p-6" aria-labelledby="preferences-heading">
        <h2 id="preferences-heading" className="mb-4 font-semibold">
          Preferences
        </h2>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium">Autosave drafts</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Keep unfinished new-entry forms so you can pick up where you left off.
            </p>
          </div>
          <Toggle
            checked={settings.autosaveDrafts}
            onChange={value => update({ autosaveDrafts: value })}
            label="Autosave drafts"
          />
        </div>
      </section>

      <section aria-labelledby="backup-heading">
        <h2 id="backup-heading" className="mb-3 px-1 font-semibold">
          Backup
        </h2>
        <BackupControls />
      </section>

      <section className="glass-card p-6" aria-labelledby="shortcuts-heading">
        <h2 id="shortcuts-heading" className="mb-4 font-semibold">
          Keyboard shortcuts
        </h2>
        <ul className="space-y-2">
          {SHORTCUTS.map(shortcut => (
            <li key={shortcut.keys} className="flex items-center justify-between text-sm">
              <span className="text-slate-600 dark:text-slate-300">{shortcut.action}</span>
              <kbd className="rounded-lg border border-slate-300 bg-slate-100 px-2 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800">
                {shortcut.keys}
              </kbd>
            </li>
          ))}
        </ul>
      </section>

      <section className="glass-card border-rose-500/30 p-6" aria-labelledby="danger-heading">
        <h2 id="danger-heading" className="mb-1 font-semibold text-rose-500">
          Danger zone
        </h2>
        <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
          Permanently erase the entire vault from this device, including all passwords, categories and settings.
        </p>
        <Button variant="danger" onClick={() => setConfirmWipe(true)}>
          <Trash2 size={16} /> Delete vault
        </Button>
      </section>

      <ConfirmDialog
        open={confirmWipe}
        onClose={() => setConfirmWipe(false)}
        onConfirm={() => {
          void destroyVault().then(() => window.location.reload());
        }}
        title="Delete the entire vault?"
        message="This permanently erases every password, category and setting stored on this device. This cannot be undone. Export a backup first if you need one."
        confirmLabel="Delete everything"
      />
    </div>
  );
}
