import { FolderOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Button } from "../components/ui/Button";
import { CATEGORY_COLORS, CATEGORY_ICONS, CategoryIcon } from "../components/ui/CategoryIcon";
import { ConfirmDialog } from "../components/ui/ConfirmDialog";
import { EmptyState } from "../components/ui/EmptyState";
import { Input } from "../components/ui/Input";
import { Modal } from "../components/ui/Modal";
import { useCategoryStore } from "../store/categoryStore";
import { useEntryStore } from "../store/entryStore";
import type { Category } from "../types";
import { cn } from "../utils/format";

type ModalState = { mode: "add" } | { mode: "edit"; category: Category } | null;

function CategoryForm({
  initial,
  onSave,
}: {
  initial?: Category;
  onSave: (input: Omit<Category, "id">) => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [color, setColor] = useState(initial?.color ?? CATEGORY_COLORS[0]);
  const [icon, setIcon] = useState(initial?.icon ?? "globe");
  const [error, setError] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Category name is required");
      return;
    }
    onSave({ name: name.trim(), color, icon });
  };
  return (
    <form onSubmit={submit} className="space-y-4">
      <Input label="Name" value={name} onChange={e => setName(e.target.value)} error={error || undefined} autoFocus />
      <div>
        <p className="mb-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">Color</p>
        <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Category color">
          {CATEGORY_COLORS.map(c => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Color ${c}`}
              onClick={() => setColor(c)}
              className={cn("h-8 w-8 rounded-full transition-transform", color === c && "scale-110 ring-2 ring-slate-800 ring-offset-2 dark:ring-white")}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>
      <div>
        <p className="mb-1.5 text-sm font-medium text-slate-600 dark:text-slate-300">Icon</p>
        <div className="grid grid-cols-6 gap-2" role="radiogroup" aria-label="Category icon">
          {Object.keys(CATEGORY_ICONS).map(key => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={icon === key}
              aria-label={`Icon ${key}`}
              onClick={() => setIcon(key)}
              className={cn(
                "flex h-10 items-center justify-center rounded-xl border transition-colors",
                icon === key
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-slate-200/70 text-slate-500 hover:bg-slate-100 dark:border-slate-800 dark:hover:bg-slate-800",
              )}
            >
              <CategoryIcon icon={key} size={18} />
            </button>
          ))}
        </div>
      </div>
      <div className="flex justify-end pt-2">
        <Button type="submit">{initial ? "Save changes" : "Create category"}</Button>
      </div>
    </form>
  );
}

export default function CategoriesPage() {
  const categories = useCategoryStore(s => s.categories);
  const add = useCategoryStore(s => s.add);
  const update = useCategoryStore(s => s.update);
  const remove = useCategoryStore(s => s.remove);
  const entries = useEntryStore(s => s.entries);
  const [modal, setModal] = useState<ModalState>(null);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of entries) map.set(e.categoryId, (map.get(e.categoryId) ?? 0) + 1);
    return map;
  }, [entries]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Categories</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Organize your vault with colors and icons.</p>
        </div>
        <Button onClick={() => setModal({ mode: "add" })}>
          <Plus size={16} /> New category
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No categories"
          description="Create categories like Social, Banking or Work to keep your passwords organized."
          action={
            <Button onClick={() => setModal({ mode: "add" })}>
              <Plus size={16} /> Create category
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map(category => (
            <div key={category.id} className="glass-card flex items-center gap-3 p-4">
              <div
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white"
                style={{ backgroundColor: category.color }}
              >
                <CategoryIcon icon={category.icon} size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{category.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {counts.get(category.id) ?? 0} {counts.get(category.id) === 1 ? "entry" : "entries"}
                </p>
              </div>
              <button
                onClick={() => setModal({ mode: "edit", category })}
                aria-label={`Edit ${category.name}`}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-200/70 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <Pencil size={15} />
              </button>
              <button
                onClick={() => setConfirmDelete(category)}
                aria-label={`Delete ${category.name}`}
                className="rounded-lg p-2 text-rose-500 hover:bg-rose-500/10"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modal !== null}
        onClose={() => setModal(null)}
        title={modal?.mode === "edit" ? `Edit \"${modal.category.name}\"` : "New category"}
      >
        {modal && (
          <CategoryForm
            initial={modal.mode === "edit" ? modal.category : undefined}
            onSave={async input => {
              if (modal.mode === "edit") await update(modal.category.id, input);
              else await add(input);
              setModal(null);
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => {
          if (confirmDelete) void remove(confirmDelete.id);
        }}
        title="Delete category?"
        message={`\"${confirmDelete?.name ?? ""}\" will be deleted. Entries in this category will become uncategorized — no passwords are deleted.`}
      />
    </div>
  );
}
