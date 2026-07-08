import { useMemo } from "react";
import { analyzePassword } from "../../utils/strength";
import { cn } from "../../utils/format";

const BAR: Record<string, string> = {
  Weak: "bg-rose-500",
  Medium: "bg-amber-500",
  Strong: "bg-lime-500",
  "Very Strong": "bg-emerald-500",
};
const TEXT: Record<string, string> = {
  Weak: "text-rose-500",
  Medium: "text-amber-500",
  Strong: "text-lime-600",
  "Very Strong": "text-emerald-500",
};

export function StrengthMeter({ password, showSuggestions = false }: { password: string; showSuggestions?: boolean }) {
  const result = useMemo(() => analyzePassword(password), [password]);
  return (
    <div>
      <div className="flex items-center gap-2">
        <div
          className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
          role="meter"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={result.score}
          aria-label="Password strength"
        >
          <div
            className={cn("h-full rounded-full transition-all duration-300", BAR[result.label])}
            style={{ width: `${Math.max(4, result.score)}%` }}
          />
        </div>
        <span className={cn("w-24 text-right text-xs font-semibold", TEXT[result.label])}>{result.label}</span>
      </div>
      {showSuggestions && password && result.suggestions.length > 0 && (
        <ul className="mt-2 space-y-1 text-xs text-slate-500 dark:text-slate-400">
          {result.suggestions.map(s => (
            <li key={s}>• {s}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
