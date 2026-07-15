import type { HistoryEntry } from "@/hooks/useHistory";

export interface Stats {
  solved: number;
  xp: number;
  streak: number;
  level: number;
}

function computeStreak(history: HistoryEntry[]): number {
  if (history.length === 0) return 0;
  const dates = new Set(
    history.map((e) => {
      const d = new Date(e.timestamp);
      return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    }),
  );
  let streak = 0;
  const today = new Date();
  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    if (dates.has(key)) {
      streak++;
    } else if (i > 0) {
      break;
    }
  }
  return streak;
}

export function computeStats(history: HistoryEntry[]): Stats {
  const solved = history.length;
  const xp = solved * 10;
  const streak = computeStreak(history);
  const level = Math.floor(xp / 50) + 1;
  return { solved, xp, streak, level };
}
