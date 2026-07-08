import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "../../utils/format";

type Variant = "primary" | "secondary" | "ghost" | "danger";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: "sm" | "md";
  children: ReactNode;
}

const styles: Record<Variant, string> = {
  primary: "bg-gradient-to-r from-accent to-accent-soft text-white shadow-md shadow-accent/25 hover:opacity-90",
  secondary:
    "border border-slate-300/70 bg-white/80 hover:bg-white dark:border-slate-700 dark:bg-slate-900/70 dark:hover:bg-slate-800",
  ghost: "hover:bg-slate-200/70 dark:hover:bg-slate-800/70",
  danger: "bg-rose-500 text-white shadow-md shadow-rose-500/25 hover:bg-rose-600",
};

export function Button({ variant = "primary", size = "md", className, children, ...rest }: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "px-3 py-1.5 text-sm" : "px-4 py-2.5 text-sm",
        styles[variant],
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
