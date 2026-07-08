import { forwardRef, useId, type TextareaHTMLAttributes } from "react";
import { cn } from "../../utils/format";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, error, className, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id ?? autoId;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        id={inputId}
        aria-invalid={Boolean(error)}
        className={cn(
          "w-full rounded-xl border border-slate-300/70 bg-white/80 px-3.5 py-2.5 text-sm placeholder:text-slate-400 focus:border-accent dark:border-slate-700 dark:bg-slate-900/70",
          error && "border-rose-400 dark:border-rose-500",
          className,
        )}
        {...rest}
      />
      {error && (
        <p role="alert" className="mt-1 text-xs text-rose-500">
          {error}
        </p>
      )}
    </div>
  );
});
