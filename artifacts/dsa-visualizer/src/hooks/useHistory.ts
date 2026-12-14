import { useState, useCallback } from "react";
import type { AnalysisResult } from "@/lib/ai/types";
import { markSyncDirty } from "../lib/sync";

export interface HistoryEntry {
  id: string;
  problemTitle: string;
  pattern: string;
  timestamp: number;
  result: AnalysisResult;
  /** Original problem text (Phase 8B — needed to generate the alternate approach). */
  problemText?: string;
  /** Brute/optimal results for this session (Phase 8B). */
  approaches?: Partial<Record<"brute" | "optimal", AnalysisResult>>;
}

const HISTORY_KEY = "dsa-visualizer-history";
const MAX_HISTORY = 12;

/** A result can only render if it has steps and code (guards poisoned entries). */
function isUsableResult(r: AnalysisResult | undefined | null): r is AnalysisResult {
  return (
    !!r &&
    Array.isArray(r.dryRun) &&
    r.dryRun.length > 0 &&
    typeof r.code === "string" &&
    r.code.trim().length > 0
  );
}

function sanitizeHistory(entries: unknown): HistoryEntry[] {
  if (!Array.isArray(entries)) return [];
  const cleaned: HistoryEntry[] = [];
  for (const raw of entries as Array<Partial<HistoryEntry>>) {
    if (!raw || !isUsableResult(raw.result)) continue;
    const entry: HistoryEntry = { ...(raw as HistoryEntry) };
    if (entry.approaches) {
      const approaches = Object.fromEntries(
        Object.entries(entry.approaches).filter(([, v]) => isUsableResult(v)),
      );
      entry.approaches = approaches as HistoryEntry["approaches"];
    }
    cleaned.push(entry);
  }
  return cleaned;
}

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    const cleaned = sanitizeHistory(parsed);
    // Persist the cleanup so dead (empty) sessions don't keep coming back.
    if (Array.isArray(parsed) && cleaned.length !== parsed.length) saveHistory(cleaned);
    return cleaned;
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {}
  markSyncDirty();
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);

  const addToHistory = useCallback((result: AnalysisResult, problemText: string) => {
    // Never persist a result that cannot render (empty code/dryRun).
    if (!isUsableResult(result)) return "";
    const title = problemText.split("\n")[0].trim().slice(0, 60) || result.pattern;
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const entry: HistoryEntry = {
      id,
      problemTitle: title,
      pattern: result.pattern,
      timestamp: Date.now(),
      result,
      problemText,
      approaches: { [result.approach ?? "optimal"]: result },
    };
    setHistory((prev) => {
      const deduplicated = prev.filter((e) => e.problemTitle !== title);
      const updated = [entry, ...deduplicated].slice(0, MAX_HISTORY);
      saveHistory(updated);
      return updated;
    });
    return id;
  }, []);

  /** Persist generated brute/optimal variants back onto the history entry. */
  const updateEntryApproaches = useCallback(
    (id: string, approaches: HistoryEntry["approaches"]) => {
      setHistory((prev) => {
        const updated = prev.map((e) => (e.id === id ? { ...e, approaches } : e));
        saveHistory(updated);
        return updated;
      });
    },
    [],
  );

  const removeFromHistory = useCallback((id: string) => {
    setHistory((prev) => {
      const updated = prev.filter((e) => e.id !== id);
      saveHistory(updated);
      return updated;
    });
  }, []);

  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  return { history, addToHistory, removeFromHistory, clearHistory, updateEntryApproaches };
}
