import { useCallback, useEffect, useRef, useState } from "react";

export type SplitMode = "sync" | "free";
export type SplitApproach = "brute" | "optimal";

interface Options {
  bruteCount: number;
  optimalCount: number;
  playing: boolean;
  speedMs: number;
  onEnd: () => void;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Master playback for split view (Phase 9).
 * - sync: one progress (0–1); each side's step = round(progress × (count−1)),
 *   so both sides finish together.
 * - free: independent step indexes; play advances both, each stops at its end.
 * Switching sync→free keeps current steps; free→sync snaps progress to the
 * focused panel's fraction.
 */
export function useSplitPlayback({ bruteCount, optimalCount, playing, speedMs, onEnd }: Options) {
  const [mode, setMode] = useState<SplitMode>("sync");
  const [progress, setProgressState] = useState(0);
  const [freeSteps, setFreeSteps] = useState<Record<SplitApproach, number>>({ brute: 0, optimal: 0 });
  const [focused, setFocused] = useState<SplitApproach>("optimal");

  const countsRef = useRef({ brute: bruteCount, optimal: optimalCount });
  countsRef.current = { brute: bruteCount, optimal: optimalCount };
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const focusedRef = useRef(focused);
  focusedRef.current = focused;
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const freeStepsRef = useRef(freeSteps);
  freeStepsRef.current = freeSteps;
  const onEndRef = useRef(onEnd);
  onEndRef.current = onEnd;

  const syncStepFor = useCallback((approach: SplitApproach, p: number) => {
    const count = approach === "brute" ? countsRef.current.brute : countsRef.current.optimal;
    return count <= 1 ? 0 : Math.round(p * (count - 1));
  }, []);

  const bruteStep =
    mode === "sync"
      ? syncStepFor("brute", progress)
      : Math.min(freeSteps.brute, Math.max(0, bruteCount - 1));
  const optimalStep =
    mode === "sync"
      ? syncStepFor("optimal", progress)
      : Math.min(freeSteps.optimal, Math.max(0, optimalCount - 1));

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      if (modeRef.current === "sync") {
        const max = Math.max(countsRef.current.brute, countsRef.current.optimal);
        if (max <= 1) {
          onEndRef.current();
          return;
        }
        const next = clamp01(progressRef.current + 1 / (max - 1));
        progressRef.current = next;
        setProgressState(next);
        if (next >= 1) onEndRef.current();
      } else {
        const c = countsRef.current;
        const next = {
          brute: Math.min(freeStepsRef.current.brute + 1, Math.max(0, c.brute - 1)),
          optimal: Math.min(freeStepsRef.current.optimal + 1, Math.max(0, c.optimal - 1)),
        };
        freeStepsRef.current = next;
        setFreeSteps(next);
        if (c.brute > 0 && c.optimal > 0 && next.brute >= c.brute - 1 && next.optimal >= c.optimal - 1) {
          onEndRef.current();
        }
      }
    }, speedMs);
    return () => window.clearInterval(id);
  }, [playing, speedMs]);

  const setProgress = useCallback((value: number) => {
    const next = clamp01(value);
    progressRef.current = next;
    setProgressState(next);
  }, []);

  const enterSplit = useCallback((approach: SplitApproach, step: number) => {
    focusedRef.current = approach;
    setFocused(approach);
    modeRef.current = "sync";
    setMode("sync");
    const count = approach === "brute" ? countsRef.current.brute : countsRef.current.optimal;
    const p = count > 1 ? clamp01(step / (count - 1)) : 0;
    progressRef.current = p;
    setProgressState(p);
    const fs: Record<SplitApproach, number> = { brute: 0, optimal: 0 };
    fs[approach] = Math.max(0, step);
    freeStepsRef.current = fs;
    setFreeSteps(fs);
  }, []);

  const setModeDirect = useCallback(
    (next: SplitMode) => {
      if (next === modeRef.current) return;
      if (next === "free") {
        const fs = {
          brute: syncStepFor("brute", progressRef.current),
          optimal: syncStepFor("optimal", progressRef.current),
        };
        freeStepsRef.current = fs;
        setFreeSteps(fs);
      } else {
        const f = focusedRef.current;
        const count = f === "brute" ? countsRef.current.brute : countsRef.current.optimal;
        const p = count > 1 ? clamp01(freeStepsRef.current[f] / (count - 1)) : 0;
        progressRef.current = p;
        setProgressState(p);
      }
      modeRef.current = next;
      setMode(next);
    },
    [syncStepFor],
  );

  const toggleMode = useCallback(() => {
    setModeDirect(modeRef.current === "sync" ? "free" : "sync");
  }, [setModeDirect]);

  const scrubTo = useCallback((ratio: number) => {
    const r = clamp01(ratio);
    if (modeRef.current === "sync") {
      progressRef.current = r;
      setProgressState(r);
    } else {
      const f = focusedRef.current;
      const count = f === "brute" ? countsRef.current.brute : countsRef.current.optimal;
      const idx = count <= 1 ? 0 : Math.round(r * (count - 1));
      const fs = { ...freeStepsRef.current, [f]: idx };
      freeStepsRef.current = fs;
      setFreeSteps(fs);
    }
  }, []);

  const stepBy = useCallback((delta: number) => {
    if (modeRef.current === "sync") {
      const max = Math.max(countsRef.current.brute, countsRef.current.optimal);
      if (max <= 1) return;
      const next = clamp01(progressRef.current + delta / (max - 1));
      progressRef.current = next;
      setProgressState(next);
    } else {
      const f = focusedRef.current;
      const count = f === "brute" ? countsRef.current.brute : countsRef.current.optimal;
      const idx = Math.min(Math.max(0, count - 1), freeStepsRef.current[f] + delta);
      const fs = { ...freeStepsRef.current, [f]: idx };
      freeStepsRef.current = fs;
      setFreeSteps(fs);
    }
  }, []);

  const setFreeStep = useCallback((approach: SplitApproach, idx: number) => {
    const fs = { ...freeStepsRef.current, [approach]: Math.max(0, idx) };
    freeStepsRef.current = fs;
    setFreeSteps(fs);
  }, []);

  const resetFocused = useCallback(() => {
    if (modeRef.current === "sync") {
      progressRef.current = 0;
      setProgressState(0);
    } else {
      const f = focusedRef.current;
      const fs = { ...freeStepsRef.current, [f]: 0 };
      freeStepsRef.current = fs;
      setFreeSteps(fs);
    }
  }, []);

  const resetBoth = useCallback(() => {
    progressRef.current = 0;
    setProgressState(0);
    const fs = { brute: 0, optimal: 0 };
    freeStepsRef.current = fs;
    setFreeSteps(fs);
  }, []);

  return {
    mode,
    progress,
    freeSteps,
    focused,
    bruteStep,
    optimalStep,
    setFocused,
    setProgress,
    enterSplit,
    toggleMode,
    setModeDirect,
    scrubTo,
    stepBy,
    setFreeStep,
    resetFocused,
    resetBoth,
  };
}
