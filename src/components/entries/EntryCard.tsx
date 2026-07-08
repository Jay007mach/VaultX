import { motion } from "framer-motion";
import {
  CopyPlus,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Pencil,
  Star,
  Trash2,
  User,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { useClipboard } from "../../hooks/useClipboard";
import { useEntryStore } from "../../store/entryStore";
import type { Category, VaultEntry } from "../../types";
import { cn, timeAgo } from "../../utils/format";
import { CategoryIcon } from "../ui/CategoryIcon";
import { StrengthMeter } from "../ui/StrengthMeter";

function IconAction({
  label,
  onClick,
  icon: Icon,
  danger,
  disabled,
}: {
  label: string;
  onClick: () => void;
  icon: LucideIcon;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "rounded-lg p-2 transition-colors disabled:opacity-40",
        danger
          ? "text-rose-500 hover:bg-rose-500/10"
          : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200",
      )}
    >
      <Icon size={16} />
    </button>
  );
}

export function EntryCard({
  entry,
  category,
  onEdit,
  onDelete,
  onDuplicate,
}: {
  entry: VaultEntry;
  category?: Category;
  onEdit: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}) {
  const [revealed, setRevealed] = useState(false);
  const copy = useClipboard();
  const toggleFavorite = useEntryStore(s => s.toggleFavorite);
  const href = entry.url ? (entry.url.startsWith("http") ? entry.url : `https://${entry.url}`) : null;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      className="glass-card p-4"
    >
      <div className="flex items-start gap-3">
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-bold text-white"
          style={{ backgroundColor: category?.color ?? "#64748b" }}
          aria-hidden="true"
        >
          {entry.name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-semibold">{entry.name}</h3>
            {category && (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: `${category.color}22`, color: category.color }}
              >
                <CategoryIcon icon={category.icon} size={11} />
                {category.name}
              </span>
            )}
          </div>
          <p className="truncate text-sm text-slate-500 dark:text-slate-400">
            {entry.username || entry.email || "No username"}
          </p>
        </div>
        <button
          onClick={() => void toggleFavorite(entry.id)}
          aria-label={entry.favorite ? "Remove from favorites" : "Add to favorites"}
          aria-pressed={entry.favorite}
          className="rounded-lg p-1.5 hover:bg-slate-200/70 dark:hover:bg-slate-800"
        >
          <Star size={17} className={entry.favorite ? "fill-amber-400 text-amber-400" : "text-slate-400"} />
        </button>
      </div>
      {revealed && (
        <div className="mt-3 space-y-2 rounded-xl bg-slate-100/80 p-3 dark:bg-slate-800/60">
          <p className="break-all font-mono text-sm">{entry.password}</p>
          <StrengthMeter password={entry.password} />
          {entry.notes && <p className="text-xs text-slate-500 dark:text-slate-400">{entry.notes}</p>}
        </div>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-1 border-t border-slate-200/70 pt-3 dark:border-slate-800">
        <IconAction
          label="Copy username"
          onClick={() => void copy(entry.username || entry.email, "Username")}
          icon={User}
          disabled={!entry.username && !entry.email}
        />
        <IconAction label="Copy password" onClick={() => void copy(entry.password, "Password")} icon={KeyRound} />
        <IconAction
          label={revealed ? "Hide password" : "Reveal password"}
          onClick={() => setRevealed(v => !v)}
          icon={revealed ? EyeOff : Eye}
        />
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${entry.name} website`}
            title="Open website"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <ExternalLink size={16} />
          </a>
        )}
        <span className="flex-1" />
        <IconAction label="Edit entry" onClick={onEdit} icon={Pencil} />
        <IconAction label="Duplicate entry" onClick={onDuplicate} icon={CopyPlus} />
        <IconAction label="Delete entry" onClick={onDelete} icon={Trash2} danger />
        <span className="ml-1 hidden text-[11px] text-slate-400 sm:inline">{timeAgo(entry.updatedAt)}</span>
      </div>
    </motion.div>
  );
}
