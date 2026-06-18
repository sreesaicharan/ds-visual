import { useState, useCallback } from "react";
import type { AnalysisResult } from "@/lib/ai/types";

export interface HistoryEntry {
  id: string;
  problemTitle: string;
  pattern: string;
  timestamp: number;
  result: AnalysisResult;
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
    const entry: HistoryEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      problemTitle: title,
      pattern: result.pattern,
      timestamp: Date.now(),
      result,
    };
    setHistory((prev) => {
      const deduplicated = prev.filter((e) => e.problemTitle !== title);
      const updated = [entry, ...deduplicated].slice(0, MAX_HISTORY);
      saveHistory(updated);
      return updated;
    });
  }, []);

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

  return { history, addToHistory, removeFromHistory, clearHistory };
}
