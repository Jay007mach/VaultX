import { Copy, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "../components/ui/Button";
import { StrengthMeter } from "../components/ui/StrengthMeter";
import { Toggle } from "../components/ui/Toggle";
import { useClipboard } from "../hooks/useClipboard";
import {
  DEFAULT_GENERATOR_OPTIONS,
  entropyOf,
  estimateCrackSeconds,
  estimateEntropy,
  generatePassword,
  type GeneratorOptions,
} from "../utils/generator";
import { formatCrackTime } from "../utils/format";

const TOGGLES: Array<{ key: keyof GeneratorOptions; label: string; hint: string }> = [
  { key: "upper", label: "Uppercase (A–Z)", hint: "Include capital letters" },
  { key: "lower", label: "Lowercase (a–z)", hint: "Include small letters" },
  { key: "numbers", label: "Numbers (0–9)", hint: "Include digits" },
  { key: "symbols", label: "Symbols (!@#$)", hint: "Include special characters" },
  { key: "excludeSimilar", label: "Exclude similar", hint: "Skip i, l, 1, L, o, 0, O" },
  { key: "excludeAmbiguous", label: "Exclude ambiguous", hint: "Skip brackets, quotes, slashes" },
  { key: "pronounceable", label: "Pronounceable", hint: "Easier to read and remember" },
];

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-slate-100/80 px-3 py-2 text-center dark:bg-slate-800/60">
      <p className="text-sm font-semibold">{value}</p>
      <p className="text-[11px] text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export default function GeneratorPage() {
  const [options, setOptions] = useState<GeneratorOptions>(DEFAULT_GENERATOR_OPTIONS);
  const [password, setPassword] = useState(() => generatePassword(DEFAULT_GENERATOR_OPTIONS));
  const [testPassword, setTestPassword] = useState("");
  const copy = useClipboard();

  useEffect(() => {
    setPassword(generatePassword(options));
  }, [options]);

  const setOption = <K extends keyof GeneratorOptions>(key: K, value: GeneratorOptions[K]) => {
    setOptions(prev => {
      const next = { ...prev, [key]: value };
      if (!next.upper && !next.lower && !next.numbers && !next.symbols) next.lower = true;
      return next;
    });
  };

  const entropy = estimateEntropy(password, options);
  const crackTime = formatCrackTime(estimateCrackSeconds(entropy));
  const testEntropy = entropyOf(testPassword);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Password Generator</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Cryptographically secure random passwords, generated locally.
        </p>
      </div>

      <div className="glass-card space-y-4 p-6">
        <div className="flex items-center gap-2 rounded-xl bg-slate-100/80 p-3 dark:bg-slate-800/60">
          <p className="min-w-0 flex-1 break-all font-mono text-lg" aria-live="polite">
            {password}
          </p>
          <Button variant="secondary" size="sm" onClick={() => setPassword(generatePassword(options))} aria-label="Regenerate password">
            <RefreshCw size={15} />
          </Button>
          <Button size="sm" onClick={() => void copy(password, "Password")}>
            <Copy size={15} /> Copy
          </Button>
        </div>
        <StrengthMeter password={password} />
        <div className="grid grid-cols-3 gap-2">
          <StatChip label="Length" value={String(password.length)} />
          <StatChip label="Entropy" value={`~${entropy} bits`} />
          <StatChip label="Est. crack time" value={crackTime} />
        </div>
        <div>
          <label htmlFor="length-slider" className="mb-1.5 flex justify-between text-sm font-medium">
            <span>Length</span>
            <span className="text-accent">{options.length}</span>
          </label>
          <input
            id="length-slider"
            type="range"
            min={6}
            max={64}
            value={options.length}
            onChange={e => setOption("length", Number(e.target.value))}
            className="w-full"
            style={{ accentColor: "rgb(var(--accent))" }}
            aria-valuemin={6}
            aria-valuemax={64}
            aria-valuenow={options.length}
          />
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {TOGGLES.map(toggle => (
            <li key={toggle.key} className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 p-3 dark:border-slate-800">
              <div>
                <p className="text-sm font-medium">{toggle.label}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{toggle.hint}</p>
              </div>
              <Toggle
                checked={Boolean(options[toggle.key])}
                onChange={value => setOption(toggle.key, value as GeneratorOptions[typeof toggle.key])}
                label={toggle.label}
              />
            </li>
          ))}
        </ul>
      </div>

      <div className="glass-card space-y-3 p-6">
        <h2 className="font-semibold">Strength Checker</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Paste any password to analyze it. It is never stored or sent anywhere.
        </p>
        <input
          type="text"
          value={testPassword}
          onChange={e => setTestPassword(e.target.value)}
          placeholder="Type or paste a password to analyze…"
          aria-label="Password to analyze"
          className="w-full rounded-xl border border-slate-300/70 bg-white/80 px-3.5 py-2.5 font-mono text-sm placeholder:font-sans placeholder:text-slate-400 dark:border-slate-700 dark:bg-slate-900/70"
        />
        {testPassword && (
          <>
            <StrengthMeter password={testPassword} showSuggestions />
            <div className="grid grid-cols-2 gap-2">
              <StatChip label="Entropy" value={`~${testEntropy} bits`} />
              <StatChip label="Est. crack time" value={formatCrackTime(estimateCrackSeconds(testEntropy))} />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
