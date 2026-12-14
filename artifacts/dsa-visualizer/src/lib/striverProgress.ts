import { useCallback, useEffect, useState } from "react";
import { markSyncDirty } from "./sync";

/** Per-question completion status on the Striver sheet (absent = todo). */
export type StriverStatus = "attempted" | "done";

export interface StriverProgressEntry {
  s: StriverStatus;
  /** Epoch ms of the last status change (0 for legacy pre-timestamp entries). */
  t: number;
}

export type StriverProgressMap = Record<string, StriverProgressEntry>;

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
      // Legacy format: bare status string. New format: {s, t}.
      if (v === "attempted" || v === "done") out[k] = { s: v, t: 0 };
      else if (
        v && typeof v === "object" && !Array.isArray(v) &&
        ((v as { s?: unknown }).s === "attempted" || (v as { s?: unknown }).s === "done")
      ) {
        const e = v as { s: StriverStatus; t?: unknown };
        out[k] = { s: e.s, t: typeof e.t === "number" ? e.t : 0 };
      }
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

function entryStatus(entry: StriverProgressEntry | string | undefined): StriverStatus | undefined {
  if (!entry) return undefined;
  return typeof entry === "string" ? (entry as StriverStatus) : entry.s;
}

export function progressTimestamp(
  progress: StriverProgressMap,
  id: string,
): number {
  const e = progress[id] as StriverProgressEntry | string | undefined;
  return e && typeof e === "object" ? e.t : 0;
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
    const s = entryStatus(progress[id]);
    if (s === "done") done++;
    else if (s === "attempted") attempted++;
  }
  return { total, done, attempted, todo: total - done - attempted };
}

const DAY_MS = 86_400_000;

/**
 * Spaced-repetition due list: Attempted items untouched for 7+ days (or
 * legacy entries with no timestamp) and Done items untouched for 30+ days.
 */
export function revisionDueIds(
  progress: StriverProgressMap,
  ids: Iterable<string>,
  now: number = Date.now(),
): string[] {
  const due: string[] = [];
  for (const id of ids) {
    const s = entryStatus(progress[id]);
    if (!s) continue;
    const t = progressTimestamp(progress, id);
    if (s === "attempted" && (t === 0 || now - t > 7 * DAY_MS)) due.push(id);
    else if (s === "done" && t > 0 && now - t > 30 * DAY_MS) due.push(id);
  }
  return due;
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
        else next[id] = { s: status, t: Date.now() };
        saveProgress(next);
        window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
        return next;
      });
    },
    [],
  );

  const statusOf = useCallback(
    (id: string): StriverStatus | "todo" => entryStatus(progress[id]) ?? "todo",
    [progress],
  );

  return { progress, setStatus, statusOf };
}
