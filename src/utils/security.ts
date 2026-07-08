import type { VaultEntry } from "../types";
import { analyzePassword } from "./strength";

export const OLD_PASSWORD_DAYS = 180;

export interface SecurityStats {
  total: number;
  weak: number;
  medium: number;
  strong: number;
  veryStrong: number;
  reused: number;
  old: number;
  favorites: number;
  score: number;
  weakEntries: VaultEntry[];
  oldEntries: VaultEntry[];
  reusedGroups: VaultEntry[][];
}

export function computeSecurityStats(entries: VaultEntry[]): SecurityStats {
  const analyzed = entries.map(e => ({ entry: e, result: analyzePassword(e.password) }));
  const weakEntries = analyzed.filter(a => a.result.label === "Weak").map(a => a.entry);
  const medium = analyzed.filter(a => a.result.label === "Medium").length;
  const strong = analyzed.filter(a => a.result.label === "Strong").length;
  const veryStrong = analyzed.filter(a => a.result.label === "Very Strong").length;

  const byPassword = new Map<string, VaultEntry[]>();
  for (const e of entries) {
    if (!e.password) continue;
    const list = byPassword.get(e.password) ?? [];
    list.push(e);
    byPassword.set(e.password, list);
  }
  const reusedGroups = [...byPassword.values()].filter(g => g.length > 1);
  const reused = reusedGroups.reduce((n, g) => n + g.length, 0);

  const cutoff = Date.now() - OLD_PASSWORD_DAYS * 24 * 60 * 60 * 1000;
  const oldEntries = entries.filter(e => e.updatedAt < cutoff);

  const avgStrength = analyzed.length
    ? analyzed.reduce((n, a) => n + a.result.score, 0) / analyzed.length
    : 100;
  const reusedRatio = entries.length ? reused / entries.length : 0;
  const oldRatio = entries.length ? oldEntries.length / entries.length : 0;
  const score = Math.round(avgStrength * 0.6 + (1 - reusedRatio) * 25 + (1 - oldRatio) * 15);

  return {
    total: entries.length,
    weak: weakEntries.length,
    medium,
    strong,
    veryStrong,
    reused,
    old: oldEntries.length,
    favorites: entries.filter(e => e.favorite).length,
    score: Math.max(0, Math.min(100, score)),
    weakEntries,
    oldEntries,
    reusedGroups,
  };
}
