import { AnimatePresence } from "framer-motion";
import { KeyRound, Plus, Search, SearchX, Star } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EntryCard } from "../components/entries/EntryCard";
import { EntryForm, type EntryFormValues } from "../components/entries/EntryForm";
import { Button } from "../components/ui/Button";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { Modal } from "../components/ui/Modal";
import { Select } from "../components/ui/Select";
import { Skeleton } from "../components/ui/Skeleton";
import { useCategoryStore } from "../store/categoryStore";
import { useEntryStore } from "../store/entryStore";
import type { SortKey, VaultEntry } from "../types";
import { cn } from "../utils/format";

type ModalState = { mode: "add" } | { mode: "edit"; entry: VaultEntry } | null;

export default function PasswordsPage() {
  const entries = useEntryStore(s => s.entries);
  const loaded = useEntryStore(s => s.loaded);
  const add = useEntryStore(s => s.add);
  const update = useEntryStore(s => s.update);
  const remove = useEntryStore(s => s.remove);
  const duplicate = useEntryStore(s => s.duplicate);
  const categories = useCategoryStore(s => s.categories);

  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<SortKey>("updated");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [confirmDelete, setConfirmDelete] = useState<VaultEntry | null>(null);

  useEffect(() => {
    const open = () => setModal({ mode: "add" });
    window.addEventListener("vaultx:new-entry", open);
    return () => window.removeEventListener("vaultx:new-entry", open);
  }, []);

  const categoryOf = useCallback((id: string) => categories.find(c => c.id === id), [categories]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = entries.filter(e => {
      if (favoritesOnly && !e.favorite) return false;
      if (categoryFilter !== "all" && e.categoryId !== categoryFilter) return false;
      if (!q) return true;
      const categoryName = categoryOf(e.categoryId)?.name ?? "";
      return [e.name, e.url, e.username, e.email, e.notes, categoryName].some(v => v.toLowerCase().includes(q));
    });
    const sorters: Record<SortKey, (a: VaultEntry, b: VaultEntry) => number> = {
      "name-asc": (a, b) => a.name.localeCompare(b.name),
      "name-desc": (a, b) => b.name.localeCompare(a.name),
      newest: (a, b) => b.createdAt - a.createdAt,
      oldest: (a, b) => a.createdAt - b.createdAt,
      updated: (a, b) => b.updatedAt - a.updatedAt,
    };
    return [...filtered].sort(sorters[sort]);
  }, [entries, search, sort, categoryFilter, favoritesOnly, categoryOf]);

  const handleSubmit = async (values: EntryFormValues) => {
    if (modal?.mode === "edit") {
      await update(modal.entry.id, values);
    } else {
      await add(values);
    }
    setModal(null);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Passwords</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {entries.length} {entries.length === 1 ? "entry" : "entries"} in your vault
          </p>
        </div>
        <Button onClick={() => setModal({ mode: "add" })}>
          <Plus size={16} /> Add password
        </Button>
      </div>

      <div className="glass-card flex flex-wrap items-center gap-2 p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            id="global-search"
            type="search"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by website, username, email, notes, category…"
            aria-label="Search passwords"
            className="w-full rounded-xl border border-slate-300/70 bg-white/80 py-2 pl-9 pr-3 text-sm placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900/70"
          />
        </div>
        <Select value={sort} onChange={e => setSort(e.target.value as SortKey)} aria-label="Sort entries" className="w-44">
          <option value="updated">Recently updated</option>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="name-asc">Name A–Z</option>
          <option value="name-desc">Name Z–A</option>
        </Select>
        <Select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
          aria-label="Filter by category"
          className="w-44"
        >
          <option value="all">All categories</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <button
          onClick={() => setFavoritesOnly(v => !v)}
          aria-pressed={favoritesOnly}
          aria-label="Show favorites only"
          title="Favorites only"
          className={cn(
            "rounded-xl border p-2.5 transition-colors",
            favoritesOnly
              ? "border-amber-400/60 bg-amber-400/10 text-amber-500"
              : "border-slate-300/70 bg-white/80 text-slate-400 dark:border-slate-700 dark:bg-slate-900/70",
          )}
        >
          <Star size={16} className={favoritesOnly ? "fill-amber-400" : undefined} />
        </button>
      </div>

      {!loaded ? (
        <div className="grid gap-3 md:grid-cols-2">
          {[0, 1, 2, 3].map(i => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      ) : entries.length === 0 ? (
        <EmptyState
          icon={KeyRound}
          title="Your vault is empty"
          description="Add your first password to get started. Everything is encrypted and stored only on this device."
          action={
            <Button onClick={() => setModal({ mode: "add" })}>
              <Plus size={16} /> Add your first password
            </Button>
          }
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title="No matches"
          description="No entries match your current search or filters. Try adjusting them."
        />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <AnimatePresence>
            {visible.map(entry => (
              <EntryCard
                key={entry.id}
                entry={entry}
                category={categoryOf(entry.categoryId)}
                onEdit={() => setModal({ mode: "edit", entry })}
                onDelete={() => setConfirmDelete(entry)}
                onDuplicate={() => void duplicate(entry.id)}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? `Edit \"${modal.entry.name}\"` : "Add password"}
        wide
      >
        {modal && (
          <EntryForm
            initial={modal.mode === "edit" ? modal.entry : undefined}
            onSubmit={handleSubmit}
            submitLabel={modal.mode === "edit" ? "Save changes" : "Add entry"}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) void remove(confirmDelete.id);
        }}
        title="Delete entry?"
        message={`\"${confirmDelete?.name ?? ""}\" will be deleted. You can undo this from the notification for a few seconds.`}
      />
    </div>
  );
}
