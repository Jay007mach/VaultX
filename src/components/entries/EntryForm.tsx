import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Wand2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useCategoryStore } from "../../store/categoryStore";
import { useDraftStore } from "../../store/draftStore";
import { useSettingsStore } from "../../store/settingsStore";
import { DEFAULT_GENERATOR_OPTIONS, generatePassword } from "../../utils/generator";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Select } from "../ui/Select";
import { StrengthMeter } from "../ui/StrengthMeter";
import { Textarea } from "../ui/Textarea";

const entrySchema = z.object({
  name: z.string().min(1, "Website name is required"),
  url: z.string(),
  username: z.string(),
  email: z.string().email("Enter a valid email").or(z.literal("")),
  password: z.string().min(1, "Password is required"),
  notes: z.string(),
  categoryId: z.string(),
  favorite: z.boolean(),
});

export type EntryFormValues = z.infer<typeof entrySchema>;

export function EntryForm({
  initial,
  onSubmit,
  submitLabel,
}: {
  initial?: Partial<EntryFormValues>;
  onSubmit: (values: EntryFormValues) => Promise<void>;
  submitLabel: string;
}) {
  const categories = useCategoryStore(s => s.categories);
  const autosaveDrafts = useSettingsStore(s => s.settings.autosaveDrafts);
  const isNew = !initial;
  const draft = useDraftStore.getState().draft;
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EntryFormValues>({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      name: "",
      url: "",
      username: "",
      email: "",
      password: "",
      notes: "",
      categoryId: "",
      favorite: false,
      ...(isNew && autosaveDrafts && draft ? draft : {}),
      ...initial,
    },
  });
  const password = watch("password");
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!isNew || !autosaveDrafts) return;
    const subscription = watch(values => useDraftStore.getState().setDraft(values as Partial<EntryFormValues>));
    return () => subscription.unsubscribe();
  }, [watch, isNew, autosaveDrafts]);

  return (
    <form
      onSubmit={handleSubmit(async values => {
        await onSubmit(values);
        if (isNew) useDraftStore.getState().setDraft(null);
      })}
      className="space-y-4"
      noValidate
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input label="Website name" placeholder="e.g. GitHub" error={errors.name?.message} {...register("name")} />
        <Input label="Website URL" placeholder="https://github.com" {...register("url")} />
        <Input label="Username" placeholder="octocat" {...register("username")} />
        <Input label="Email" type="email" placeholder="you@example.com" error={errors.email?.message} {...register("email")} />
      </div>
      <div>
        <div className="flex items-end gap-2">
          <div className="relative flex-1">
            <Input
              label="Password"
              type={showPassword ? "text" : "password"}
              error={errors.password?.message}
              className="pr-10 font-mono"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(v => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setValue("password", generatePassword(DEFAULT_GENERATOR_OPTIONS), {
                shouldValidate: true,
                shouldDirty: true,
              });
              setShowPassword(true);
            }}
          >
            <Wand2 size={15} /> Generate
          </Button>
        </div>
        {password && (
          <div className="mt-2">
            <StrengthMeter password={password} />
          </div>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Category" {...register("categoryId")}>
          <option value="">No category</option>
          {categories.map(c => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
        <div className="flex items-end pb-1.5">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" className="h-4 w-4 rounded accent-[rgb(var(--accent))]" {...register("favorite")} />
            Mark as favorite
          </label>
        </div>
      </div>
      <Textarea label="Notes" rows={3} placeholder="Optional notes…" {...register("notes")} />
      <div className="flex justify-end pt-2">
        <Button type="submit" disabled={isSubmitting}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
