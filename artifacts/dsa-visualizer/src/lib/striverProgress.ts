import { useCallback, useEffect, useState } from "react";
import { markSyncDirty } from "./sync";

/** Per-question completion status on the Striver sheet (absent = todo). */
export type StriverStatus = "attempted" | "done";

export type StriverProgressMap = Record<string, StriverStatus>;

const STORAGE_KEY = "dsa-trace:striver-progress:v1";
const CHANGE_EVENT = "dsa-trace:striver-progress";

function loadProgress(): StriverProgressMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const out: StriverProgressMap = {};
    for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
      if (v === "attempted" || v === "done") out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

function saveProgress(progress: StriverProgressMap): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Storage unavailable — progress still works in-memory for the session.
  }
  markSyncDirty();
}

export interface StriverCounts {
  total: number;
  done: number;
  attempted: number;
  todo: number;
}

export function countProgress(
  progress: StriverProgressMap,
  ids: Iterable<string>,
): StriverCounts {
  let done = 0;
  let attempted = 0;
  let total = 0;
  for (const id of ids) {
    total++;
    const s = progress[id];
    if (s === "done") done++;
    else if (s === "attempted") attempted++;
  }
  return { total, done, attempted, todo: total - done - attempted };
}

/**
 * Shared sheet progress state. Multiple mounted instances (Learn list and
 * solution page both set status) stay in sync via a window event.
 */
export function useStriverProgress() {
  const [progress, setProgress] = useState<StriverProgressMap>(loadProgress);

  useEffect(() => {
    const onChange = () => setProgress(loadProgress());
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const setStatus = useCallback(
    (id: string, status: StriverStatus | "todo") => {
      setProgress((prev) => {
        const next = { ...prev };
        if (status === "todo") delete next[id];
        else next[id] = status;
        saveProgress(next);
        window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
        return next;
      });
    },
    [],
  );

  const statusOf = useCallback(
    (id: string): StriverStatus | "todo" => progress[id] ?? "todo",
    [progress],
  );

  return { progress, setStatus, statusOf };
}
