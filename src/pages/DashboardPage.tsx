import { FolderOpen, History, KeyRound, ShieldAlert, Star, type LucideIcon } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ScoreRing } from "../components/ui/ScoreRing";
import { PageSkeleton } from "../components/ui/Skeleton";
import { useActivityStore } from "../store/activityStore";
import { useCategoryStore } from "../store/categoryStore";
import { useEntryStore } from "../store/entryStore";
import { cn, timeAgo } from "../utils/format";
import { computeSecurityStats } from "../utils/security";

function StatCard({
  icon: Icon,
  label,
  value,
  to,
  alert,
}: {
  icon: LucideIcon;
  label: string;
  value: number;
  to: string;
  alert?: boolean;
}) {
  return (
    <Link to={to} className="glass-card block p-5 transition-transform hover:-translate-y-0.5">
      <div
        className={cn(
          "mb-3 flex h-10 w-10 items-center justify-center rounded-xl",
          alert ? "bg-rose-500/10 text-rose-500" : "bg-accent/10 text-accent",
        )}
      >
        <Icon size={20} />
      </div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
    </Link>
  );
}

export default function DashboardPage() {
  const entries = useEntryStore(s => s.entries);
  const loaded = useEntryStore(s => s.loaded);
  const categories = useCategoryStore(s => s.categories);
  const activity = useActivityStore(s => s.items);
  const stats = useMemo(() => computeSecurityStats(entries), [entries]);
  const recent = useMemo(() => [...entries].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, 5), [entries]);

  if (!loaded) return <PageSkeleton />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Your vault at a glance. Everything stays on this device.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={KeyRound} label="Total Passwords" value={stats.total} to="/passwords" />
        <StatCard icon={FolderOpen} label="Categories" value={categories.length} to="/categories" />
        <StatCard icon={Star} label="Favorites" value={stats.favorites} to="/passwords" />
        <StatCard icon={ShieldAlert} label="Weak Passwords" value={stats.weak} to="/security" alert={stats.weak > 0} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="glass-card flex flex-col items-center justify-center gap-3 p-6 text-center">
          <h2 className="font-semibold">Security Score</h2>
          <ScoreRing score={stats.score} />
          <Link to="/security" className="text-sm font-medium text-accent hover:underline">
            Open Security Center →
          </Link>
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-3 font-semibold">Recent Entries</h2>
          {recent.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No entries yet.{" "}
              <Link to="/passwords" className="font-medium text-accent hover:underline">
                Add your first password
              </Link>
              .
            </p>
          ) : (
            <ul className="space-y-2">
              {recent.map(entry => (
                <li key={entry.id}>
                  <Link
                    to="/passwords"
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-slate-200/50 dark:hover:bg-slate-800/60"
                  >
                    <span className="truncate font-medium">{entry.name}</span>
                    <span className="ml-2 shrink-0 text-xs text-slate-400">{timeAgo(entry.updatedAt)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="glass-card p-6">
          <h2 className="mb-3 flex items-center gap-2 font-semibold">
            <History size={16} className="text-accent" /> Recent Activity
          </h2>
          {activity.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">Activity from this session will appear here.</p>
          ) : (
            <ul className="space-y-2">
              {activity.slice(0, 6).map(item => (
                <li key={item.id} className="flex items-center justify-between text-sm">
                  <span className="truncate">{item.message}</span>
                  <span className="ml-2 shrink-0 text-xs text-slate-400">{timeAgo(item.time)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
