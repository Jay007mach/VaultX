import { FileJson, FileSpreadsheet, ShieldCheck, Upload } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import type { EncryptedBackup } from "../../services/vaultService";
import { useActivityStore } from "../../store/activityStore";
import { useEntryStore } from "../../store/entryStore";
import { useToastStore } from "../../store/toastStore";
import {
  applyImport,
  decryptImport,
  exportCsvFile,
  exportEncryptedBackup,
  exportPlainJson,
  parseImportFile,
} from "../../utils/importExport";
import { Button } from "../ui/Button";
import { ConfirmDialog } from "../ui/ConfirmDialog";
import { Input } from "../ui/Input";
import { Modal } from "../ui/Modal";

function PasswordPromptModal({
  open,
  title,
  description,
  submitLabel,
  withConfirm,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  description: string;
  submitLabel: string;
  withConfirm?: boolean;
  onClose: () => void;
  onSubmit: (password: string) => void | Promise<void>;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (open) {
      setPassword("");
      setConfirm("");
      setError("");
    }
  }, [open]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError("Password is required");
      return;
    }
    if (withConfirm && password.length < 8) {
      setError("Use at least 8 characters");
      return;
    }
    if (withConfirm && password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    void onSubmit(password);
  };
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-slate-500 dark:text-slate-400">{description}</p>
        <Input
          label="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          error={error || undefined}
          autoFocus
        />
        {withConfirm && (
          <Input label="Confirm password" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} />
        )}
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}

export function BackupControls() {
  const show = useToastStore(s => s.show);
  const entryCount = useEntryStore(s => s.entries.length);
  const fileRef = useRef<HTMLInputElement>(null);
  const [exportModal, setExportModal] = useState(false);
  const [plainConfirm, setPlainConfirm] = useState(false);
  const [csvConfirm, setCsvConfirm] = useState(false);
  const [pendingBackup, setPendingBackup] = useState<EncryptedBackup | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file: File) => {
    setBusy(true);
    try {
      const parsed = await parseImportFile(file);
      if (parsed.kind === "error") {
        show(parsed.message, "error");
      } else if (parsed.kind === "encrypted") {
        setPendingBackup(parsed.backup);
      } else {
        const result = await applyImport({ entries: parsed.entries, categories: parsed.categories });
        useActivityStore.getState().log(`Imported ${result.entries} entries`);
        show(`Imported ${result.entries} entries and ${result.categories} new categories`);
      }
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <section className="glass-card p-6" aria-labelledby="export-heading">
        <h2 id="export-heading" className="font-semibold">
          Export
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Download a copy of your vault. The encrypted format is recommended.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Button onClick={() => setExportModal(true)} disabled={entryCount === 0}>
            <ShieldCheck size={16} /> Encrypted JSON (recommended)
          </Button>
          <Button variant="secondary" onClick={() => setPlainConfirm(true)} disabled={entryCount === 0}>
            <FileJson size={16} /> Plain JSON
          </Button>
          <Button variant="secondary" onClick={() => setCsvConfirm(true)} disabled={entryCount === 0}>
            <FileSpreadsheet size={16} /> CSV
          </Button>
        </div>
      </section>
      <section className="glass-card p-6" aria-labelledby="import-heading">
        <h2 id="import-heading" className="font-semibold">
          Import
        </h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Import a VaultX backup (encrypted or plain JSON) or a CSV file with name, url, username, email, password,
          notes, category and favorite columns.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".json,.csv,application/json,text/csv"
          className="sr-only"
          aria-label="Choose a backup file"
          onChange={e => {
            const file = e.target.files?.[0];
            if (file) void handleFile(file);
          }}
        />
        <Button className="mt-4" variant="secondary" disabled={busy} onClick={() => fileRef.current?.click()}>
          <Upload size={16} /> {busy ? "Importing…" : "Choose file…"}
        </Button>
      </section>

      <PasswordPromptModal
        open={exportModal}
        title="Encrypt backup"
        description="Choose a password for this backup file. You will need it to import the backup later."
        withConfirm
        submitLabel="Export"
        onClose={() => setExportModal(false)}
        onSubmit={password => {
          exportEncryptedBackup(password);
          useActivityStore.getState().log("Exported encrypted backup");
          show("Encrypted backup downloaded");
          setExportModal(false);
        }}
      />
      <PasswordPromptModal
        open={pendingBackup !== null}
        title="Unlock backup"
        description="Enter the password this backup was encrypted with."
        submitLabel="Import"
        onClose={() => setPendingBackup(null)}
        onSubmit={async password => {
          if (!pendingBackup) return;
          const data = decryptImport(pendingBackup, password);
          if (!data) {
            show("Incorrect backup password", "error");
            return;
          }
          const result = await applyImport(data);
          useActivityStore.getState().log(`Imported ${result.entries} entries`);
          show(`Imported ${result.entries} entries and ${result.categories} new categories`);
          setPendingBackup(null);
        }}
      />
      <ConfirmDialog
        open={plainConfirm}
        onClose={() => setPlainConfirm(false)}
        title="Export unencrypted JSON?"
        message="This file will contain all of your passwords in plain text. Anyone with access to the file can read them. Store it securely and delete it when done."
        confirmLabel="Export anyway"
        onConfirm={() => {
          exportPlainJson();
          useActivityStore.getState().log("Exported plain JSON");
          show("Plain JSON exported — keep it safe", "info");
        }}
      />
      <ConfirmDialog
        open={csvConfirm}
        onClose={() => setCsvConfirm(false)}
        title="Export CSV?"
        message="CSV files are not encrypted. All passwords will be readable in plain text."
        confirmLabel="Export anyway"
        onConfirm={() => {
          exportCsvFile();
          useActivityStore.getState().log("Exported CSV");
          show("CSV exported — keep it safe", "info");
        }}
      />
    </div>
  );
}
