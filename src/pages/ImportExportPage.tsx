import { BackupControls } from "../components/backup/BackupControls";

export default function ImportExportPage() {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Import / Export</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Back up your vault or bring in data from another password manager. Imports are validated before anything is
          saved.
        </p>
      </div>
      <BackupControls />
    </div>
  );
}
