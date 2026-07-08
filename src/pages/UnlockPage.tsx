import { zodResolver } from "@hookform/resolvers/zod";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { StrengthMeter } from "../components/ui/StrengthMeter";
import { useVaultStore } from "../store/vaultStore";

const createSchema = z
  .object({
    password: z
      .string()
      .min(8, "Use at least 8 characters")
      .regex(/[A-Za-z]/, "Include at least one letter")
      .regex(/\d/, "Include at least one number"),
    confirm: z.string(),
  })
  .refine(data => data.password === data.confirm, { message: "Passwords do not match", path: ["confirm"] });

type CreateValues = z.infer<typeof createSchema>;

function CreateForm() {
  const create = useVaultStore(s => s.create);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateValues>({ resolver: zodResolver(createSchema), defaultValues: { password: "", confirm: "" } });
  const password = watch("password");
  return (
    <form
      onSubmit={handleSubmit(async values => {
        await new Promise(r => setTimeout(r, 30));
        await create(values.password);
      })}
      className="space-y-4"
      noValidate
    >
      <div className="rounded-xl border border-amber-400/40 bg-amber-400/10 p-3 text-xs text-amber-700 dark:text-amber-300">
        Your master password encrypts everything and <strong>cannot be recovered</strong>. If you forget it, your vault
        is lost forever.
      </div>
      <Input
        label="Master password"
        type="password"
        autoFocus
        error={errors.password?.message}
        {...register("password")}
      />
      {password && <StrengthMeter password={password} />}
      <Input label="Confirm master password" type="password" error={errors.confirm?.message} {...register("confirm")} />
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? "Creating vault…" : "Create vault"}
      </Button>
    </form>
  );
}

function UnlockForm() {
  const unlock = useVaultStore(s => s.unlock);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError("Enter your master password");
      return;
    }
    setBusy(true);
    setError("");
    await new Promise(r => setTimeout(r, 30));
    const ok = await unlock(password);
    setBusy(false);
    if (!ok) {
      setError("Incorrect master password");
      setPassword("");
      setShakeKey(k => k + 1);
    }
  };
  return (
    <motion.form
      key={shakeKey}
      animate={shakeKey > 0 ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : undefined}
      transition={{ duration: 0.4 }}
      onSubmit={submit}
      className="space-y-4"
    >
      <Input
        label="Master password"
        type="password"
        autoFocus
        value={password}
        onChange={e => setPassword(e.target.value)}
        error={error || undefined}
      />
      <Button type="submit" className="w-full" disabled={busy}>
        {busy ? "Unlocking…" : "Unlock vault"}
      </Button>
    </motion.form>
  );
}

export default function UnlockPage() {
  const status = useVaultStore(s => s.status);
  return (
    <div className="app-gradient flex min-h-screen items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: "spring", damping: 24, stiffness: 260 }}
        className="glass-card w-full max-w-md p-8"
      >
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-accent-soft text-white shadow-lg shadow-accent/30">
            <ShieldCheck size={30} />
          </div>
          <h1 className="text-2xl font-bold">VaultX</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {status === "setup"
              ? "Create a master password to set up your local vault."
              : "Enter your master password to unlock your vault."}
          </p>
        </div>
        {status === "setup" ? <CreateForm /> : <UnlockForm />}
        <p className="mt-6 text-center text-[11px] text-slate-400 dark:text-slate-500">
          100% offline · AES encrypted · data never leaves this device
        </p>
      </motion.div>
    </div>
  );
}
