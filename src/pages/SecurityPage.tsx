import { AlertTriangle, CalendarClock, CopyX, KeyRound, ShieldCheck, ShieldOff } from "lucide-react";
import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "../components/ui/EmptyState";
import { ScoreRing } from "../components/ui/ScoreRing";
import { useCategoryStore } from "../store/categoryStore";
import { useEntryStore } from "../store/entryStore";
import { formatDate } from "../utils/format";
import { OLD_PASSWORD_DAYS, computeSecurityStats } from "../utils/security";

function Tile({ label, value, tone }: { label: string; value: number; tone: "neutral" | "good" | "bad" }) {
  const toneClass = tone === "bad" ? "text-rose-500" : tone === "good" ? "text-emerald-500" : "";
  return (
    <div className="glass-card p-4 text-center">
      <p className={`text-2xl font-bold ${toneClass}`}>{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
    </div>
  );
}

export default function SecurityPage() {
  const entries = useEntryStore(s => s.entries);
  const categories = useCategoryStore(s => s.categories);
  const stats = useMemo(() => computeSecurityStats(entries), [entries]);

  const strengthData = [
    { name: "Weak", value: stats.weak, color: "#f43f5e" },
    { name: "Medium", value: stats.medium, color: "#f59e0b" },
    { name: "Strong", value: stats.strong, color: "#84cc16" },
    { name: "Very Strong", value: stats.veryStrong, color: "#10b981" },
  ].filter(d => d.value > 0);

  const categoryData = categories
    .map(c => ({ name: c.name, count: entries.filter(e => e.categoryId === c.id).length }))
    .filter(d => d.count > 0);

  if (entries.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold">Security Center</h1>
        <EmptyState
          icon={ShieldCheck}
          title="Nothing to analyze yet"
          description="Add passwords to your vault and VaultX will analyze their strength, reuse and age here."
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold">Security Center</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Health analysis of every password in your vault.</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-card flex flex-col items-center justify-center gap-2 p-6">
          <h2 className="font-semibold">Security Score</h2>
          <ScoreRing score={stats.score} size={140} />
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Based on strength, reuse and password age
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:col-span-2 lg:grid-cols-3">
          <Tile label="Total passwords" value={stats.total} tone="neutral" />
          <Tile label="Weak passwords" value={stats.weak} tone={stats.weak > 0 ? "bad" : "good"} />
          <Tile label="Reused passwords" value={stats.reused} tone={stats.reused > 0 ? "bad" : "good"} />
          <Tile label="Strong passwords" value={stats.strong + stats.veryStrong} tone="good" />
          <Tile label={`Old (>${OLD_PASSWORD_DAYS}d)`} value={stats.old} tone={stats.old > 0 ? "bad" : "good"} />
          <Tile label="Favorites" value={stats.favorites} tone="neutral" />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="glass-card p-6">
          <h2 className="mb-2 font-semibold">Strength distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={strengthData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90} paddingAngle={3} strokeWidth={0}>
                {strengthData.map(d => (
                  <Cell key={d.name} fill={d.color} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-2 font-semibold">Entries per category</h2>
          {categoryData.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No categorized entries yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip cursor={{ fill: "rgba(148,163,184,0.1)" }} />
                <Bar dataKey="count" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-card p-6">
          <h2 className="mb-3 flex items-center gap-2 font-semibold">
            <ShieldOff size={16} className="text-rose-500" /> Weak passwords
          </h2>
          {stats.weakEntries.length === 0 ? (
            <p className="text-sm text-emerald-500">No weak passwords. Nice work.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {stats.weakEntries.map(e => (
                <li key={e.id} className="flex items-center gap-2">
                  <AlertTriangle size={13} className="shrink-0 text-rose-500" />
                  <span className="truncate">{e.name}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-3 flex items-center gap-2 font-semibold">
            <CopyX size={16} className="text-amber-500" /> Reused passwords
          </h2>
          {stats.reusedGroups.length === 0 ? (
            <p className="text-sm text-emerald-500">Every password is unique.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {stats.reusedGroups.map((group, i) => (
                <li key={i} className="rounded-lg bg-amber-400/10 p-2">
                  <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                    Shared by {group.length} entries:
                  </p>
                  <p className="truncate">{group.map(e => e.name).join(", ")}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-3 flex items-center gap-2 font-semibold">
            <CalendarClock size={16} className="text-sky-500" /> Old passwords
          </h2>
          {stats.oldEntries.length === 0 ? (
            <p className="text-sm text-emerald-500">All passwords are fresh.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {stats.oldEntries.map(e => (
                <li key={e.id} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-2">
                    <KeyRound size={13} className="shrink-0 text-sky-500" />
                    <span className="truncate">{e.name}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">{formatDate(e.updatedAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
