import { forwardRef, useId, type ReactNode, type SelectHTMLAttributes } from "react";
import { cn } from "../../utils/format";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  children: ReactNode;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { label, className, id, children, ...rest },
  ref,
) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className="w-full">
      {label && (
        <label htmlFor={selectId} className="mb-1.5 block text-sm font-medium text-slate-600 dark:text-slate-300">
          {label}
        </label>
      )}
      <select
        ref={ref}
        id={selectId}
        className={cn(
          "w-full rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900/70",
          className,
        )}
        {...rest}
      >
        {children}
      </select>
    </div>
  );
});
