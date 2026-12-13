import { useState, useCallback } from "react";
import type { AnalysisResult } from "@/lib/ai/types";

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

function loadHistory(): HistoryEntry[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(entries: HistoryEntry[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
  } catch {}
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(loadHistory);

  const addToHistory = useCallback((result: AnalysisResult, problemText: string) => {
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
