import { useState, useEffect, useRef, useCallback, memo, lazy, Suspense, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence, LayoutGroup, MotionConfig } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import {
  ChevronDown, ChevronRight, Columns2,
  Download, StickyNote, X, Keyboard,
  PanelRight, PanelRightClose, Code2, Layers,
  MessageSquare, Loader2, Eye, ListOrdered, Zap, Film, Timer, FileCode2, Volume2, VolumeX,
} from "lucide-react";
import html2canvas from "html2canvas";
import { AnalysisError, type AnalysisResult, type StepState } from "@/lib/ai/types";
import type { Stats } from "@/hooks/useStats";
import { explainStep, type ExplainMode } from "@/lib/ai/explainStep";
import { ArrayVisualizer } from "@/components/ArrayVisualizer";
import { HashMapVisualizer } from "@/components/HashMapVisualizer";
import { LinkedListVisualizer } from "@/components/LinkedListVisualizer";
import { TreeVisualizer } from "@/components/TreeVisualizer";
import { GraphVisualizer } from "@/components/GraphVisualizer";
import { MatrixVisualizer } from "@/components/MatrixVisualizer";
import { PredictMode } from "@/components/PredictMode";
import { ExportDialog } from "@/components/ExportDialog";
import { StackVisualizer, QueueVisualizer } from "@/components/StackQueueVisualizer";
import { AppHeader } from "@/components/layout/AppHeader";
import { CodePanel } from "@/components/CodePanel";
import { VariablesPanel } from "@/components/VariablesPanel";
import { StepControls } from "@/components/StepControls";
import { MetadataPanel } from "@/components/MetadataPanel";
import { StepChat } from "@/components/StepChat";
import { CompareDialog } from "../components/CompareDialog";
import { CallStackPanel } from "@/components/CallStackPanel";
import { ResizeDivider, usePersistedSize } from "@/components/ResizeDivider";
import { analyzeAlt } from "../lib/ai/client";
import { downloadResultHtml } from "../lib/htmlVisual";
import { toast } from "sonner";
import { parseBigO, SEVERITY_COLORS } from "../lib/bigO";
import { useSplitPlayback } from "../hooks/useSplitPlayback";

// Lazy: keeps recharts out of the main bundle until the Complexity tab renders.
const ComplexityPanel = lazy(() =>
  import("../components/ComplexityPanel").then((m) => ({ default: m.ComplexityPanel })),
);

type MobileTab = "visual" | "code" | "vars";
type SideTab = "vars" | "notes" | "chat" | "complexity";

export type Approach = "brute" | "optimal";

interface Props {
  result: AnalysisResult | null;
  stats: Stats;
  initialApproaches?: Partial<Record<Approach, AnalysisResult>>;
  activeApproach: Approach;
  onActiveApproachChange: (approach: Approach) => void;
  problemText?: string;
  onApproachGenerated?: (approaches: Partial<Record<Approach, AnalysisResult>>) => void;
}

/** Desktop three-pane layout at ≥1024px; below that the columns become tabs. */
function useIsWide(minWidth = 1024) {
  const [wide, setWide] = useState(() => window.innerWidth >= minWidth);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${minWidth}px)`);
    const onChange = () => setWide(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [minWidth]);
  return wide;
}

type SplitTab = "codeA" | "codeB" | "varsA" | "varsB" | "notes" | "chat";

/** Memoized canvas structures for one step — shared by single and split views. */
function CanvasContents({ stateObj }: { stateObj: StepState }) {
  return (
    <div className="flex-1 flex items-center justify-center overflow-x-auto min-h-0">
      <div className="flex flex-col gap-4">
          {(stateObj.arrays?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">{stateObj.arrays.map((arr, i) => <ArrayVisualizer key={`arr-${arr.name}-${i}`} arrayState={arr} />)}</div>
          )}
          {(stateObj.hashmaps?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">{stateObj.hashmaps.map((hm, i) => <HashMapVisualizer key={`hm-${hm.name}-${i}`} hashMapState={hm} />)}</div>
          )}
          {(stateObj.linkedLists?.length ?? 0) > 0 && (
            <div className="flex flex-col gap-4">{stateObj.linkedLists.map((ll, i) => <LinkedListVisualizer key={`ll-${ll.name}-${i}`} listState={ll} />)}</div>
          )}
          {(stateObj.trees?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">{stateObj.trees.map((t, i) => <TreeVisualizer key={`tree-${t.name}-${i}`} treeState={t} />)}</div>
          )}
          {(stateObj.graphs?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">{stateObj.graphs.map((g, i) => <GraphVisualizer key={`graph-${g.name}-${i}`} graphState={g} />)}</div>
          )}
          {(stateObj.matrices?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">{stateObj.matrices.map((m, i) => <MatrixVisualizer key={`mat-${m.name}-${i}`} matrixState={m} />)}</div>
          )}
          {(stateObj.stacks?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-8">{stateObj.stacks.map((s, i) => <StackVisualizer key={`stack-${s.name}-${i}`} stackState={s} />)}</div>
          )}
          {(stateObj.queues?.length ?? 0) > 0 && (
            <div className="flex flex-col gap-4">{stateObj.queues.map((q, i) => <QueueVisualizer key={`queue-${q.name}-${i}`} queueState={q} />)}</div>
          )}
          {(stateObj.callStack?.length ?? 0) >= 2 && (
            <CallStackPanel frames={stateObj.callStack ?? []} />
          )}
        </div>
    </div>
  );
}

const MemoCanvasContents = memo(CanvasContents);

interface SplitPanelProps {
  approach: "brute" | "optimal";
  approachResult: AnalysisResult;
  stepIndex: number;
  focused: boolean;
  onFocus: () => void;
  doneEarly: boolean;
  children?: ReactNode;
}

function SplitPanel({ approach, approachResult, stepIndex, focused, onFocus, doneEarly, children }: SplitPanelProps) {
  const color = approach === "brute" ? "var(--brute)" : "var(--acid)";
  const count = approachResult.dryRun.length;
  const clamped = Math.min(Math.max(0, stepIndex), Math.max(0, count - 1));
  const step = approachResult.dryRun[clamped];
  const timeBigO = approachResult.complexity?.time ?? "—";
  const chipColor = SEVERITY_COLORS[parseBigO(timeBigO)];

  return (
    <section
      onClick={onFocus}
      aria-label={`${approach} panel`}
      className="panel flex-1 min-w-0 flex flex-col overflow-hidden"
      style={{
        borderTop: `2px solid ${color}`,
        outline: focused ? `1px solid ${color}` : "none",
        outlineOffset: -1,
      }}
    >
      <header className="flex items-center gap-2 px-3 py-2 border-b border-line flex-shrink-0">
        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--fg)" }}>
          {approach === "brute" ? "Brute force" : "Optimal"}
        </span>
        <span
          className="font-mono text-[10px] border px-1.5 py-px rounded flex-shrink-0"
          style={{ color: chipColor, borderColor: chipColor }}
        >
          {timeBigO}
        </span>
        {doneEarly && (
          <span className="font-mono text-[10px] flex-shrink-0" style={{ color: "var(--ok)" }}>
            ✓ done in {count} steps
          </span>
        )}
        <span className="ml-auto font-mono text-[11px] flex-shrink-0 tabular-nums" style={{ color: "var(--dim)" }}>
          step {clamped + 1}/{count}
        </span>
      </header>

      <LayoutGroup id={`split-${approach}`}>
        <div className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
          {step && <MemoCanvasContents stateObj={step.state} />}
        </div>
      </LayoutGroup>

      <div className="flex-shrink-0 border-t border-line px-3 py-2">
        <p className="text-xs leading-snug line-clamp-2" style={{ color: "var(--fg)" }}>
          {step?.description ?? ""}
        </p>
        {children}
      </div>
    </section>
  );
}

export function VisualizerPage({
  result: baseResult,
  stats,
  initialApproaches,
  activeApproach,
  onActiveApproachChange,
  problemText,
  onApproachGenerated,
}: Props) {
  const [, setLocation] = useLocation();
  const isWide = useIsWide();
  const isXL = useIsWide(1280);

  const [currentStep, setCurrentStep] = useState(0);
  const [splitMode, setSplitMode] = useState(false);
  const [splitLowerOpen, setSplitLowerOpen] = useState(false);
  const [splitTab, setSplitTab] = useState<SplitTab>("codeA");
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1500);
  const [annotationsByApproach, setAnnotationsByApproach] = useState<
    Record<Approach, Record<number, string>>
  >({ brute: {}, optimal: {} });
  const [bookmarksByApproach, setBookmarksByApproach] = useState<Record<Approach, Set<number>>>({
    brute: new Set(),
    optimal: new Set(),
  });
  const [showSidebar, setShowSidebar] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  // Resizable pane widths (desktop layout + split view, persisted).
  const [codePaneW, setCodePaneW] = usePersistedSize("dsa-trace:viz-code-width", 340, 240, 560);
  const [sidePaneW, setSidePaneW] = usePersistedSize("dsa-trace:viz-side-width", 304, 240, 560);
  const [splitPct, setSplitPct] = usePersistedSize("dsa-trace:viz-split-pct", 50, 20, 80);
  const [exporting, setExporting] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  // Snapshot of playback state taken when export starts, restored when it ends.
  const exportSnapshotRef = useRef<{ step: number; playing: boolean } | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>("visual");
  const [sideTab, setSideTab] = useState<SideTab>("vars");
  const [altExplanations, setAltExplanations] = useState<Record<number, string>>({});
  const [pendingExplain, setPendingExplain] = useState<Set<number>>(new Set());
  const [explainModes, setExplainModes] = useState<Record<number, ExplainMode>>({});

  // ── Recall mode ────────────────────────────────────────
  const [recallMode, setRecallMode] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState<Set<number>>(new Set());
  const [recallInput, setRecallInput] = useState("");
  const [savedPredictions, setSavedPredictions] = useState<Record<number, string>>({});

  // ⚡ Predict mode (Phase 13 §4) — mutually exclusive with recall.
  const [predictMode, setPredictMode] = useState(false);
  const [predictScore, setPredictScore] = useState({ correct: 0, total: 0 });
  const [predictAnswered, setPredictAnswered] = useState(false);

  // ⏱ Exam mode: 60-second timed predict run (score resets on start).
  const [examMode, setExamMode] = useState(false);
  const [examLeft, setExamLeft] = useState(60);
  const examEndsAtRef = useRef<number | null>(null);
  const predictScoreRef = useRef(predictScore);
  predictScoreRef.current = predictScore;

  // 🔊 Voice narration — reads the current step aloud (persisted toggle).
  const [narrationOn, setNarrationOn] = useState<boolean>(() => {
    try {
      return localStorage.getItem("dsa-trace:narration") === "on";
    } catch {
      return false;
    }
  });

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepAreaRef = useRef<HTMLDivElement>(null);

  /* ── Brute vs Optimal approaches (Phase 8B) ───────────── */
  const [approaches, setApproaches] = useState<Partial<Record<Approach, AnalysisResult>>>(() => {
    const map: Partial<Record<Approach, AnalysisResult>> = { ...(initialApproaches ?? {}) };
    if (baseResult) {
      const key = baseResult.approach ?? "optimal";
      if (!map[key]) map[key] = baseResult;
    }
    return map;
  });
  // activeApproach is controlled by App (survives route remounts on history updates).
  const [loadingAlt, setLoadingAlt] = useState<Approach | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);

  const approachesRef = useRef(approaches);
  approachesRef.current = approaches;
  const activeApproachRef = useRef(activeApproach);
  activeApproachRef.current = activeApproach;

  // Everything below reads the ACTIVE approach's result (single-view behavior).
  const result = approaches[activeApproach] ?? baseResult;

  const annotations = annotationsByApproach[activeApproach] ?? {};
  const setAnnotations = (updater: (prev: Record<number, string>) => Record<number, string>) =>
    setAnnotationsByApproach((prev) => ({
      ...prev,
      [activeApproach]: updater(prev[activeApproach] ?? {}),
    }));
  const bookmarks = bookmarksByApproach[activeApproach];

  const totalSteps = result?.dryRun.length ?? 0;

  /* ── Split playback (Phase 9) ─────────────────────────── */
  const currentStepRef = useRef(currentStep);
  currentStepRef.current = currentStep;
  const split = useSplitPlayback({
    bruteCount: approaches.brute?.dryRun.length ?? 0,
    optimalCount: approaches.optimal?.dryRun.length ?? 0,
    playing: isPlaying && splitMode,
    speedMs,
    onEnd: () => setIsPlaying(false),
  });
  const focusedStep = split.focused === "brute" ? split.bruteStep : split.optimalStep;
  const focusedResult: AnalysisResult | undefined = approaches[split.focused] ?? result ?? undefined;
  const narrationText = splitMode
    ? (focusedResult?.dryRun[focusedStep]?.description ?? "")
    : (result?.dryRun[currentStep]?.description ?? "");

  // Reset recall input when step changes
  useEffect(() => {
    if (recallMode) setRecallInput("");
  }, [currentStep, recallMode]);

  /* ── Play/stop ──────────────────────────────────────── */
  const stopPlay = useCallback(() => {
    if (intervalRef.current !== null) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setIsPlaying(false);
  }, []);

  useEffect(() => {
    if (!isPlaying || splitMode) return;
    intervalRef.current = setInterval(() => {
      setCurrentStep((s) => {
        if (s >= totalSteps - 1) { stopPlay(); return s; }
        return s + 1;
      });
    }, speedMs);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, speedMs, totalSteps, stopPlay, splitMode]);

  /* ── Nav ────────────────────────────────────────────── */
  const handleNext = useCallback(() => {
    if (splitMode) { split.stepBy(1); return; }
    stopPlay(); setCurrentStep((s) => Math.max(0, Math.min(s + 1, totalSteps - 1)));
  }, [stopPlay, totalSteps, splitMode, split]);
  const handlePrev = useCallback(() => {
    if (splitMode) { split.stepBy(-1); return; }
    stopPlay(); setCurrentStep((s) => Math.max(s - 1, 0));
  }, [stopPlay, splitMode, split]);
  const handleReset = useCallback(() => {
    if (splitMode) { split.resetFocused(); return; }
    stopPlay(); setCurrentStep(0);
  }, [stopPlay, splitMode, split]);
  const handleJump = useCallback((i: number) => {
    if (splitMode) { split.setFreeStep(split.focused, i); return; }
    stopPlay(); setCurrentStep(i);
  }, [stopPlay, splitMode, split]);
  const handlePlayPause = useCallback(() => {
    if (isPlaying) { stopPlay(); return; }
    if (splitMode) {
      if (split.mode === "sync") {
        if (split.progress >= 1) split.setProgress(0);
      } else if (
        split.bruteStep >= (approaches.brute?.dryRun.length ?? 1) - 1 &&
        split.optimalStep >= (approaches.optimal?.dryRun.length ?? 1) - 1
      ) {
        split.resetBoth();
      }
      setIsPlaying(true);
      return;
    }
    if (currentStep >= totalSteps - 1) setCurrentStep(0);
    setIsPlaying(true);
  }, [isPlaying, stopPlay, currentStep, totalSteps, splitMode, split, approaches]);

  /* ── Keyboard ───────────────────────────────────────── */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") { e.preventDefault(); handleNext(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); handlePrev(); }
      if (e.key === " ") { e.preventDefault(); handlePlayPause(); }
      if (e.key === "r" || e.key === "R") handleReset();
      if (e.key === "End") { e.preventDefault(); handleJump(totalSteps - 1); }
      if (e.key === "Home") { e.preventDefault(); handleJump(0); }
      if (e.key === "b" || e.key === "B") toggleBookmark(currentStep);
      if ((e.key === "s" || e.key === "S") && isXL) { void toggleSplit(); }
      if ((e.key === "f" || e.key === "F") && splitMode) { split.toggleMode(); }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, handlePrev, handlePlayPause, handleReset, handleJump, totalSteps, currentStep, isXL, splitMode, split]);

  /* ── Export ─────────────────────────────────────────── */
  async function handleExport() {
    if (exporting) return;
    // On small screens the canvas lives behind the "Visual" tab — switch first.
    if (!isWide && mobileTab !== "visual") {
      setMobileTab("visual");
      await new Promise((r) => setTimeout(r, 260));
    }
    if (!stepAreaRef.current) return;
    setExporting(true);
    try {
      // The card animates in via framer-motion (rAF-driven). Never capture it
      // mid-fade — wait until it has settled (bounded so export can't hang).
      const t0 = performance.now();
      while (performance.now() - t0 < 1500) {
        const el = stepAreaRef.current;
        if (!el || parseFloat(getComputedStyle(el).opacity) >= 0.99) break;
        await new Promise((r) => setTimeout(r, 50));
      }
      const target = stepAreaRef.current;
      if (!target) return;
      const canvas = await html2canvas(target, {
        backgroundColor: getComputedStyle(target).getPropertyValue("--ink").trim() || undefined,
        scale: 2,
      });
      const link = document.createElement("a");
      link.download = `dsa-step-${currentStep + 1}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } finally { setExporting(false); }
  }

  /* ⚡ Export (Phase 13 §5) ─────────────────────────────────────────────── */
  function getExportTarget(includeCaption: boolean): HTMLElement | null {
    const el = stepAreaRef.current;
    if (!el) return null;
    // The canvas card's parent column also holds the caption card; widening to
    // it gives us "canvas + caption" without a second ref.
    if (includeCaption && el.parentElement) return el.parentElement;
    return el;
  }

  /** Jump to a step and resolve once the frame has painted (for export). */
  async function goToStepForExport(index: number): Promise<void> {
    stopPlay();
    setCurrentStep(index);
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise<void>((r) => requestAnimationFrame(() => r()));
    await new Promise((r) => setTimeout(r, 60));
  }

  function handleExportingChange(next: boolean): void {
    setExporting(next);
    if (next) {
      exportSnapshotRef.current = { step: currentStep, playing: isPlaying };
      stopPlay();
    }
  }

  function handleExportFinished(): void {
    const snap = exportSnapshotRef.current;
    exportSnapshotRef.current = null;
    if (snap) setCurrentStep(snap.step);
  }

  function toggleBookmark(i: number) {
    const approach = splitMode ? split.focused : activeApproach;
    const idx = splitMode ? (split.focused === "brute" ? split.bruteStep : split.optimalStep) : i;
    setBookmarksByApproach((prev) => {
      const next = { ...prev, [approach]: new Set(prev[approach]) };
      next[approach].has(idx) ? next[approach].delete(idx) : next[approach].add(idx);
      return next;
    });
  }

  /* ── Brute vs Optimal switching/generation ────────────── */
  function clearStepTransients() {
    setAltExplanations({});
    setPendingExplain(new Set());
    setExplainModes({});
    setSavedPredictions({});
    setRevealedSteps(recallMode ? new Set([0]) : new Set());
    setRecallInput("");
  }

  function switchTo(target: Approach) {
    onActiveApproachChange(target);
    setCurrentStep(0);
    stopPlay();
    clearStepTransients();
  }

  function problemForAlt(): string {
    if (problemText?.trim()) return problemText;
    const b = baseResult;
    return b ? `${b.pattern}\n\n${b.intuition}` : "";
  }

  async function generateApproach(target: Approach, activate: boolean): Promise<boolean> {
    if (approachesRef.current[target]) {
      if (activate) switchTo(target);
      return true;
    }
    setLoadingAlt(target);
    try {
      const alt = await analyzeAlt(problemForAlt(), activeApproachRef.current);
      const next = { ...approachesRef.current, [target]: alt };
      approachesRef.current = next;
      setApproaches(next);
      onApproachGenerated?.(next);
      if (activate) switchTo(target);
      return true;
    } catch (err) {
      const description =
        err instanceof AnalysisError && err.status === 429
          ? `Rate limited — retry in ${err.retryAfter ?? 30}s.`
          : err instanceof AnalysisError
            ? err.message
            : "Couldn't generate that approach.";
      toast.error(`Couldn't generate the ${target} approach`, {
        description,
        action: {
          label: "Retry",
          onClick: () => {
            void generateApproach(target, activate);
          },
        },
      });
      return false;
    } finally {
      setLoadingAlt(null);
    }
  }

  function handleSwitchApproach(target: Approach) {
    if (loadingAlt || target === activeApproach) return;
    if (approachesRef.current[target]) switchTo(target);
    else void generateApproach(target, true);
  }

  function handleSegmentKey(e: ReactKeyboardEvent<HTMLDivElement>) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const tabs = Array.from(e.currentTarget.querySelectorAll<HTMLElement>('[role="tab"]'));
    const idx = tabs.indexOf(document.activeElement as HTMLElement);
    const dir = e.key === "ArrowRight" ? 1 : -1;
    const next = tabs[(idx + dir + tabs.length) % tabs.length];
    if (!next) return;
    next.focus();
    handleSwitchApproach(next.id === "approach-tab-brute" ? "brute" : "optimal");
  }

  /* ── Split view toggle + focused re-explain (Phase 9) ── */
  async function toggleSplit(): Promise<void> {
    if (splitMode) {
      exitSplit();
      return;
    }
    if (!isXL) return;
    const other: Approach = activeApproachRef.current === "brute" ? "optimal" : "brute";
    const ok = await generateApproach(other, false);
    if (!ok) return;
    split.enterSplit(activeApproachRef.current, currentStepRef.current);
    clearStepTransients();
    setSplitMode(true);
  }

  function exitSplit() {
    const focusedStep = split.focused === "brute" ? split.bruteStep : split.optimalStep;
    setSplitMode(false);
    onActiveApproachChange(split.focused);
    setCurrentStep(focusedStep);
    stopPlay();
  }

  // Auto-exit split below the xl breakpoint.
  useEffect(() => {
    if (splitMode && !isXL) {
      const focusedStep = split.focused === "brute" ? split.bruteStep : split.optimalStep;
      setSplitMode(false);
      onActiveApproachChange(split.focused);
      setCurrentStep(focusedStep);
      stopPlay();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isXL, splitMode]);

  function renderReExplain(approach: Approach) {
    const approachResult = approaches[approach];
    if (!approachResult) return null;
    const stepIdx = approach === "brute" ? split.bruteStep : split.optimalStep;
    const modeNow = explainModes[stepIdx];
    const altText = altExplanations[stepIdx];
    const pending = pendingExplain.has(stepIdx);
    return (
      <div className="mt-1.5">
        <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          {approach} · re-explain
        </span>
        <div className="flex items-center gap-1.5 mt-1">
          {(["simpler", "technical"] as ExplainMode[]).map((mode) => (
            <button
              key={mode}
              onClick={() => void handleExplainStep(stepIdx, mode, approachResult)}
              className="font-mono text-[10px] px-2 py-0.5 border rounded-lg transition-colors"
              style={{
                borderColor: modeNow === mode ? "var(--acid)" : "var(--line)",
                color: modeNow === mode ? "var(--acid)" : "var(--dim)",
              }}
            >
              {mode === "simpler" ? "↓ simpler" : "↑ technical"}
            </button>
          ))}
          {pending && (
            <Loader2 size={11} className="animate-spin" style={{ color: "var(--acid)" }} aria-hidden="true" />
          )}
        </div>
        {altText && (
          <p className="font-mono text-[11px] mt-1 leading-snug" style={{ color: "var(--fg)" }}>
            {altText}
          </p>
        )}
      </div>
    );
  }

  /* ── Recall helpers ─────────────────────────────────── */
  function toggleRecallMode() {
    if (recallMode) {
      setRecallMode(false);
      setRevealedSteps(new Set());
      setSavedPredictions({});
    } else {
      setPredictMode(false); // mutually exclusive with predict
      setRecallMode(true);
      setRevealedSteps(new Set([0]));
    }
  }

  function togglePredictMode() {
    if (predictMode) {
      setPredictMode(false);
      setPredictAnswered(false);
      setExamMode(false);
      examEndsAtRef.current = null;
    } else {
      setRecallMode(false); // mutually exclusive with recall
      setRevealedSteps(new Set());
      setSavedPredictions({});
      setPredictMode(true);
      setPredictAnswered(false);
    }
  }

  function toggleExamMode() {
    if (examMode) {
      setExamMode(false);
      examEndsAtRef.current = null;
      setPredictMode(false);
      setPredictAnswered(false);
    } else {
      setRecallMode(false);
      setRevealedSteps(new Set());
      setSavedPredictions({});
      setPredictMode(true);
      setPredictAnswered(false);
      setPredictScore({ correct: 0, total: 0 });
      examEndsAtRef.current = Date.now() + 60_000;
      setExamLeft(60);
      setExamMode(true);
    }
  }

  function toggleNarration() {
    setNarrationOn((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("dsa-trace:narration", next ? "on" : "off");
      } catch {
        // Storage unavailable — toggle still applies for this session.
      }
      if (!next) window.speechSynthesis?.cancel();
      return next;
    });
  }

  // Speak the current step whenever it changes (or narration is enabled).
  useEffect(() => {
    if (!narrationOn) {
      window.speechSynthesis?.cancel();
      return;
    }
    const text = narrationText.trim();
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.03;
    utterance.pitch = 1;
    window.speechSynthesis.speak(utterance);
  }, [narrationOn, narrationText]);

  // Stop talking when leaving the visualizer.
  useEffect(() => {
    return () => window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    if (!examMode) return;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil(((examEndsAtRef.current ?? Date.now()) - Date.now()) / 1000));
      setExamLeft(left);
      if (left <= 0) {
        window.clearInterval(id);
        const s = predictScoreRef.current;
        setExamMode(false);
        examEndsAtRef.current = null;
        setPredictMode(false);
        setPredictAnswered(false);
        toast.info(`Time's up — exam summary ${s.correct}/${s.total} correct`);
      }
    }, 250);
    return () => window.clearInterval(id);
  }, [examMode]);

  function revealCurrentStep() {
    if (recallInput.trim()) {
      setSavedPredictions((p) => ({ ...p, [currentStep]: recallInput.trim() }));
    }
    setRecallInput("");
    setRevealedSteps((p) => new Set([...p, currentStep]));
  }

  const isStepRevealed = !recallMode || revealedSteps.has(currentStep);

  /* ── Explain step ───────────────────────────────────── */
  async function handleExplainStep(stepIdx: number, mode: ExplainMode, approachResult: AnalysisResult | null = result) {
    if (!approachResult || pendingExplain.has(stepIdx)) return;
    setPendingExplain((p) => { const s = new Set(p); s.add(stepIdx); return s; });
    setExplainModes((p) => ({ ...p, [stepIdx]: mode }));
    try {
      const explanation = await explainStep(approachResult.dryRun[stepIdx]?.description ?? "", approachResult.pattern, mode);
      setAltExplanations((p) => ({ ...p, [stepIdx]: explanation }));
    } catch { /* silently fail */ }
    finally { setPendingExplain((p) => { const s = new Set(p); s.delete(stepIdx); return s; }); }
  }

  /* ── Guard ──────────────────────────────────────────── */
  if (!result) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center"
        style={{ background: "var(--ink)" }}
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: "var(--acid)" }}>
          No dry-run loaded
        </p>
        <p className="text-sm max-w-md leading-relaxed" style={{ color: "var(--dim)" }}>
          You're on the visualizer, but no analysis is loaded in this session — opening or
          refreshing this page directly loses the in-memory result.
          Head back to analyze a problem, or reopen one from your recent sessions there.
        </p>
        <button
          type="button"
          onClick={() => setLocation("/")}
          className="font-mono text-xs font-bold px-4 py-2 transition-all hover:brightness-110"
          style={{ background: "var(--acid)", color: "var(--ink)", borderRadius: 10 }}
        >
          ← back to analyze
        </button>
      </div>
    );
  }

  /* A result with no steps (e.g. a stale/truncated generation) has nothing
     to render — explain instead of showing a blank 1/0 canvas. */
  if (!result.dryRun.length) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center gap-4 px-6 text-center"
        style={{ background: "var(--ink)" }}
      >
        <p className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color: "var(--bad)" }}>
          No steps to show
        </p>
        <p className="text-sm max-w-md leading-relaxed" style={{ color: "var(--dim)" }}>
          This result came back without any dry-run steps, so there is nothing to visualize.
          Head back and analyze again — a fresh run regenerates the full step-by-step simulation.
        </p>
        <button
          type="button"
          onClick={() => setLocation("/")}
          className="font-mono text-xs font-bold px-4 py-2 transition-all hover:brightness-110"
          style={{ background: "var(--acid)", color: "var(--ink)", borderRadius: 10 }}
        >
          ← back to analyze
        </button>
      </div>
    );
  }

  const step =
    result.dryRun[currentStep] ?? {
      description: "",
      codeLineStart: undefined,
      codeLineEnd: undefined,
      state: { variables: [] },
    };
  const state = step?.state ?? { arrays: [], hashmaps: [], linkedLists: [], trees: [], graphs: [], matrices: [], stacks: [], queues: [], variables: [] };
  const hasNote = !!annotations[currentStep]?.trim();
  const noteCount = Object.values(annotations).filter((n) => n.trim()).length;
  const codeLines = result.code.split("\n");

  /** Right-hand panel actions — jump to the right tab (and tab group on small screens). */
  function openSideTab(tab: SideTab) {
    setSideTab(tab);
    if (!isWide) setMobileTab("vars");
  }

  /* ── Recall panel ───────────────────────────────────── */
  const RecallPanel = (
    <div className="border border-line rounded-lg p-3" style={{ background: "var(--ink)" }}>
      <p className="font-mono text-[10px] uppercase tracking-widest mb-1" style={{ color: "var(--signal)" }}>
        [recall mode]
      </p>
      <p className="font-mono text-xs mb-3" style={{ color: "var(--dim)" }}>
        step <span className="font-bold" style={{ color: "var(--fg)" }}>[{String(currentStep + 1).padStart(2, "0")}]</span> — what do you predict happens next?
      </p>
      <textarea
        value={recallInput}
        onChange={(e) => setRecallInput(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) revealCurrentStep(); }}
        placeholder="I think the algorithm will..."
        className="w-full bg-transparent border border-line rounded-lg font-mono text-xs p-2 resize-none outline-none mb-3 placeholder:text-dim"
        style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
        rows={3}
        autoFocus
      />
      <div className="flex items-center gap-3">
        <button
          onClick={revealCurrentStep}
          className="font-mono text-xs px-4 py-2 font-bold rounded-lg bg-acid text-ink transition-all hover:brightness-110"
        >
          REVEAL STEP →
        </button>
        <button
          onClick={() => { setRecallInput(""); setRevealedSteps((p) => new Set([...p, currentStep])); }}
          className="font-mono text-xs transition-colors"
          style={{ color: "var(--dim)" }}
        >
          skip
        </button>
        <span className="ml-auto font-mono text-[10px]" style={{ color: "var(--dim)" }}>
          ctrl+↵ to reveal
        </span>
      </div>
    </div>
  );

  /* ── Canvas (the hero) ──────────────────────────────── */
  // Persistent across steps: structures animate in place (pointer glides,
  // change-flashes) instead of the whole canvas remounting every step.
  const CanvasCard = (
    <motion.div
      ref={stepAreaRef}
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={EASE_OUT}
      className="panel relative overflow-hidden flex-1 min-h-[260px] flex flex-col"
    >
      {/* Ghost step number — crossfades as the step advances */}
      <AnimatePresence initial={false}>
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 0.5, y: 0 }}
          exit={{ opacity: 0, y: 8 }}
          transition={EASE_OUT}
          className="ghost-num absolute right-6 top-4 z-0 select-none pointer-events-none"
        >
          {String(currentStep + 1).padStart(2, "0")}
        </motion.div>
      </AnimatePresence>

      <div className="relative z-10 flex flex-col flex-1 p-3 sm:p-4 min-h-0">
        <div className="flex items-center gap-2 mb-3 flex-shrink-0">
          <span className="font-mono text-xs font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>
            state
          </span>
          <span
            className="font-mono text-xs border border-line px-2 py-0.5 rounded-md"
            style={{ color: "var(--fg)" }}
          >
            step {currentStep + 1}/{totalSteps}
          </span>
        </div>

        {loadingAlt ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 min-h-0" aria-busy="true">
            <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>
              Generating {loadingAlt} approach…
            </p>
            <div className="flex gap-2" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="w-12 h-12 border border-line rounded animate-pulse" />
              ))}
            </div>
          </div>
        ) : isStepRevealed ? (
          <MemoCanvasContents stateObj={state} />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-2" style={{ color: "var(--dim)" }}>
            <Eye size={18} />
            <p className="font-mono text-xs text-center">
              state hidden — predict the next step, then reveal
            </p>
          </div>
        )}
      </div>
    </motion.div>
  );

  /* ── Caption card (beneath the canvas) ──────────────── */
  const CaptionCard = (
    <div className="panel p-3 sm:p-4 flex-shrink-0">
      {predictMode ? (
        <PredictMode
          step={step}
          nextStep={result.dryRun[currentStep + 1]}
          active={predictMode}
          onAnswer={(correct) => {
            setPredictAnswered(true);
            // Brief flash, then advance to the next step.
            window.setTimeout(() => {
              setPredictAnswered(false);
              handleNext();
            }, 900);
            // Summary toast at the last step.
            if (currentStep >= totalSteps - 1) {
              toast.info(
                `Predict summary — ${predictScore.correct}/${predictScore.total} correct`,
              );
            }
            void correct;
          }}
          onScore={(correct, total) => setPredictScore({ correct, total })}
        />
      ) : !isStepRevealed ? RecallPanel : (
        <>
          <div className="flex items-start gap-3">
            <span
              className="flex-shrink-0 font-mono text-xs border border-line px-2 py-0.5 mt-0.5 rounded"
              style={{ color: "var(--dim)" }}
            >
              {String(currentStep + 1).padStart(2, "0")}
            </span>

            <div className="flex-1 min-w-0">
              {/* Prediction comparison */}
              {recallMode && savedPredictions[currentStep] && (
                <div className="mb-3 border-l-2 pl-3" style={{ borderColor: "var(--line-strong)" }}>
                  <p className="font-mono uppercase tracking-wider mb-1" style={{ color: "var(--dim)", fontSize: 9 }}>your prediction</p>
                  <p className="font-mono text-xs italic" style={{ color: "var(--fg)" }}>
                    {savedPredictions[currentStep]}
                  </p>
                </div>
              )}

              <motion.p
                key={currentStep}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.15 }}
                className="text-[15px] leading-relaxed"
                style={{ color: "var(--fg)" }}
              >
                {step.description}
              </motion.p>

              {/* Alt explanation */}
              <AnimatePresence>
                {(altExplanations[currentStep] || pendingExplain.has(currentStep)) && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-2 border-l-2 pl-3 overflow-hidden"
                    style={{ borderColor: "var(--acid)" }}
                  >
                    <p className="font-mono uppercase tracking-wider mb-1" style={{ color: "var(--dim)", fontSize: 9 }}>
                      {explainModes[currentStep] === "simpler" ? "↓ simpler" : "↑ technical"}
                    </p>
                    {pendingExplain.has(currentStep) ? (
                      <div className="flex items-center gap-2 font-mono text-xs" style={{ color: "var(--dim)" }}>
                        <Loader2 size={11} className="animate-spin" style={{ color: "var(--acid)" }} />
                        asking ai...
                      </div>
                    ) : (
                      <p className="font-mono text-xs" style={{ color: "var(--fg)" }}>
                        {altExplanations[currentStep]}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Action row */}
          <div className="flex items-center flex-wrap gap-x-3 gap-y-2 mt-3 pt-3 border-t border-line">
            <span className="font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--dim)" }}>
              re-explain
            </span>
            <div className="flex items-center gap-1.5">
              {(["simpler", "technical"] as ExplainMode[]).map((mode) => {
                const isActive = altExplanations[currentStep] && explainModes[currentStep] === mode;
                return (
                  <button
                    key={mode}
                    onClick={() => {
                      if (isActive) {
                        setAltExplanations((p) => { const n = { ...p }; delete n[currentStep]; return n; });
                      } else {
                        handleExplainStep(currentStep, mode);
                      }
                    }}
                    disabled={pendingExplain.has(currentStep)}
                    className="font-mono text-[11px] px-2 py-1 border rounded-lg transition-colors disabled:opacity-40"
                    style={{
                      background: isActive ? "var(--acid)" : "transparent",
                      borderColor: isActive ? "var(--acid)" : "var(--line)",
                      color: isActive ? "var(--ink)" : "var(--dim)",
                      fontWeight: isActive ? 700 : 400,
                    }}
                  >
                    {mode === "simpler" ? "↓ simpler" : "↑ technical"}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => openSideTab("notes")}
              className="flex items-center gap-1.5 font-mono text-[11px] transition-colors"
              style={{ color: hasNote ? "var(--fg)" : "var(--dim)" }}
            >
              <StickyNote size={11} />
              {hasNote ? "note*" : "note"}
            </button>

            <button
              onClick={() => openSideTab("chat")}
              className="ml-auto flex items-center gap-1.5 font-mono text-[11px] px-3 py-1.5 border border-line rounded-lg transition-colors hover:bg-elevated hover:border-line-strong"
              style={{ color: "var(--fg)" }}
            >
              <MessageSquare size={11} style={{ color: "var(--acid)" }} />
              Ask about this step
            </button>
          </div>
        </>
      )}
    </div>
  );

  /* ── Right panel: Variables | Notes | Chat ──────────── */
  const sideTabs: Array<{ id: SideTab; label: string }> = [
    { id: "vars", label: "Variables" },
    { id: "notes", label: "Notes" },
    { id: "chat", label: "Chat" },
    { id: "complexity", label: "Complexity" },
  ];

  const SidePanel = (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-shrink-0 flex border-b border-line">
        {sideTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSideTab(t.id)}
            className="flex-1 px-2 py-3 font-mono text-[13px] transition-colors border-b-2 -mb-px"
            style={{
              color: sideTab === t.id ? "var(--fg)" : "var(--dim)",
              borderColor: sideTab === t.id ? "var(--acid)" : "transparent",
              fontWeight: sideTab === t.id ? 700 : 400,
            }}
          >
            {t.label}
            {t.id === "notes" && noteCount > 0 && (
              <span className="ml-1" style={{ color: "var(--mark)" }}>•</span>
            )}
          </button>
        ))}
      </div>

      {/* Variables */}
      <div className={sideTab === "vars" ? "flex-1 overflow-y-auto p-3 min-h-0" : "hidden"}>
        {state.variables.length === 0 ? (
          <p className="font-mono text-sm" style={{ color: "var(--dim)" }}>
            no variables tracked on this step.
          </p>
        ) : (
          <>
            <p className="font-mono text-xs uppercase tracking-widest mb-2.5" style={{ color: "var(--dim)" }}>
              $ vars
            </p>
            <VariablesPanel variables={state.variables} />
          </>
        )}
      </div>

      {/* Notes */}
      <div className={sideTab === "notes" ? "flex-1 overflow-y-auto p-3 min-h-0" : "hidden"}>
        <div className="panel p-3">
          <div className="flex items-center justify-between mb-2 gap-2">
            <span className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--dim)" }}>
              note · step {currentStep + 1}
            </span>
            {hasNote && (
              <button
                onClick={() => setAnnotations((p) => ({ ...p, [currentStep]: "" }))}
                aria-label="Clear note"
                style={{ color: "var(--dim)" }}
                className="hover:text-fg transition-colors"
              >
                <X size={11} />
              </button>
            )}
          </div>
          <textarea
            value={annotations[currentStep] ?? ""}
            onChange={(e) => setAnnotations((p) => ({ ...p, [currentStep]: e.target.value }))}
            placeholder="your notes for this step..."
            rows={7}
            className="w-full bg-transparent border border-line rounded-lg font-mono text-sm leading-relaxed p-2.5 resize-none outline-none placeholder:text-dim"
            style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
          />
          <p className="font-mono text-[11px] mt-2" style={{ color: "var(--dim)" }}>
            {noteCount} step{noteCount === 1 ? "" : "s"} annotated · saved as you type
          </p>
        </div>
      </div>

      {/* Chat */}
      <div className={sideTab === "chat" ? "flex-1 overflow-y-auto p-3 min-h-0" : "hidden"}>
        <StepChat
          embedded
          active={sideTab === "chat"}
          pattern={result.pattern}
          stepDescription={step.description}
          codeLines={codeLines}
          highlightStart={step.codeLineStart}
          highlightEnd={step.codeLineEnd}
          variables={state.variables}
          stepNumber={currentStep + 1}
        />
      </div>

      {/* Complexity */}
      <div className={sideTab === "complexity" ? "flex-1 overflow-y-auto p-3 min-h-0" : "hidden"}>
        <Suspense
          fallback={
            <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>
              loading complexity…
            </p>
          }
        >
          <ComplexityPanel
            complexity={result.complexity}
            stepNumber={currentStep + 1}
            stepTotal={totalSteps}
            bruteTime={approaches.brute?.complexity?.time}
            optimalTime={approaches.optimal?.complexity?.time}
            onCompare={() => setCompareOpen(true)}
            onReanalyze={() => setLocation("/")}
          />
        </Suspense>
      </div>
    </div>
  );

  /* ── Render ─────────────────────────────────────────── */
  return (
    // `exporting` collapses every framer-motion transition so html2canvas
    // never catches a card mid-fade.
    <MotionConfig transition={exporting ? { duration: 0, ease: "linear" } : undefined}>
    <div
      className="relative h-screen flex flex-col overflow-hidden"
      style={{ background: "var(--ink)" }}
    >
      {/* ── Header ───────────────────────────────────────── */}
      <AppHeader
        streak={stats.streak}
        title={result.pattern}
        right={
          <>
            {/* Brute vs Optimal */}
            <div
              role="tablist"
              aria-label="Approach"
              onKeyDown={handleSegmentKey}
              className="flex items-center border border-line rounded-lg overflow-hidden flex-shrink-0"
            >
              {(["brute", "optimal"] as Approach[]).map((a) => {
                const isActive = activeApproach === a;
                const exists = !!approaches[a];
                return (
                  <button
                    key={a}
                    id={`approach-tab-${a}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-label={a === "brute" ? "Brute force approach" : "Optimal approach"}
                    disabled={!!loadingAlt}
                    onClick={() => handleSwitchApproach(a)}
                    className="flex items-center gap-1.5 px-2.5 py-1 font-mono text-[11px] transition-colors disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-acid"
                    style={{
                      background: isActive ? (a === "brute" ? "var(--brute)" : "var(--acid)") : "transparent",
                      color: isActive ? "var(--ink)" : "var(--dim)",
                      fontWeight: isActive ? 700 : 400,
                    }}
                  >
                    {exists && !isActive && (
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: a === "brute" ? "var(--brute)" : "var(--acid)" }}
                      />
                    )}
                    {a === "brute" ? (
                      <>
                        <span className="approach-full">Brute force</span>
                        <span className="approach-short">Brute</span>
                      </>
                    ) : (
                      "Optimal"
                    )}
                  </button>
                );
              })}
            </div>

            {isXL && (
              <button
                onClick={() => {
                  void toggleSplit();
                }}
                aria-pressed={splitMode}
                aria-label={splitMode ? "Exit split view" : "Split view: compare brute force and optimal"}
                title="Split view (S)"
                className="p-1.5 border rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-acid flex-shrink-0"
                style={{
                  color: splitMode ? "var(--acid)" : "var(--dim)",
                  borderColor: splitMode ? "var(--acid)" : "var(--line)",
                  background: "transparent",
                }}
              >
                <Columns2 size={13} aria-hidden="true" />
              </button>
            )}

            {/* Complexity pills */}
            {result.complexity && (
              <>
                <span className="hidden md:inline flex-shrink-0 font-mono text-[11px] border border-line px-2 py-0.5 rounded-lg" style={{ color: "var(--dim)" }}>
                  T:{result.complexity.time}
                </span>
                <span className="hidden lg:inline flex-shrink-0 font-mono text-[11px] border border-line px-2 py-0.5 rounded-lg" style={{ color: "var(--dim)" }}>
                  S:{result.complexity.space}
                </span>
              </>
            )}

            {/* Recall toggle */}
            <button
              onClick={toggleRecallMode}
              aria-label="Toggle recall mode"
              className="flex items-center gap-1 font-mono text-xs border px-2 py-1 rounded-lg transition-all"
              style={{
                background: recallMode ? "var(--acid)" : "transparent",
                borderColor: recallMode ? "var(--acid)" : "var(--line)",
                color: recallMode ? "var(--ink)" : "var(--dim)",
                fontWeight: recallMode ? 700 : 400,
              }}
              title="Guess before reveal"
            >
              <Eye size={11} />
              <span className="hidden lg:inline">RECALL</span>
            </button>

            {/* Predict toggle (Phase 13 §4) — mutually exclusive with recall */}
            <button
              onClick={togglePredictMode}
              aria-label="Toggle predict mode"
              aria-pressed={predictMode}
              className="flex items-center gap-1 font-mono text-xs border px-2 py-1 rounded-lg transition-all"
              style={{
                background: predictMode ? "var(--acid)" : "transparent",
                borderColor: predictMode ? "var(--acid)" : "var(--line)",
                color: predictMode ? "var(--ink)" : "var(--dim)",
                fontWeight: predictMode ? 700 : 400,
              }}
              title="Predict the next value before it happens"
            >
              <Zap size={11} />
              <span className="hidden lg:inline">PREDICT</span>
            </button>

            {/* Exam toggle — 60s timed predict run */}
            <button
              onClick={toggleExamMode}
              aria-label="Toggle 60 second exam mode"
              aria-pressed={examMode}
              className="flex items-center gap-1 font-mono text-xs border px-2 py-1 rounded-lg transition-all"
              style={{
                background: examMode ? "var(--acid)" : "transparent",
                borderColor: examMode ? "var(--acid)" : "var(--line)",
                color: examMode ? "var(--ink)" : "var(--dim)",
                fontWeight: examMode ? 700 : 400,
              }}
              title="60-second timed predict exam"
            >
              <Timer size={11} />
              <span className="hidden lg:inline">EXAM</span>
            </button>

            {/* Voice narration toggle — reads steps aloud via speechSynthesis */}
            <button
              onClick={toggleNarration}
              aria-label="Toggle voice narration"
              aria-pressed={narrationOn}
              className="flex items-center gap-1 font-mono text-xs border px-2 py-1 rounded-lg transition-all"
              style={{
                background: narrationOn ? "var(--acid)" : "transparent",
                borderColor: narrationOn ? "var(--acid)" : "var(--line)",
                color: narrationOn ? "var(--ink)" : "var(--dim)",
                fontWeight: narrationOn ? 700 : 400,
              }}
              title="Voice narration: read each step aloud"
            >
              {narrationOn ? <Volume2 size={11} /> : <VolumeX size={11} />}
              <span className="hidden lg:inline">NARRATE</span>
            </button>

            {/* Keyboard */}
            <button
              onClick={() => setShowKeys((v) => !v)}
              aria-label="Keyboard shortcuts"
              className="p-1.5 border border-line rounded-lg transition-all hidden lg:flex"
              style={{
                background: showKeys ? "var(--acid)" : "transparent",
                color: showKeys ? "var(--ink)" : "var(--dim)",
                borderColor: showKeys ? "var(--acid)" : "var(--line)",
              }}
              title="Keyboard shortcuts"
            >
              <Keyboard size={12} />
            </button>

            {/* Details drawer */}
            <button
              onClick={() => setShowSidebar((v) => !v)}
              aria-label="Details"
              className="p-1.5 border border-line rounded-lg transition-colors"
              style={{
                background: showSidebar ? "var(--acid)" : "transparent",
                color: showSidebar ? "var(--ink)" : "var(--dim)",
                borderColor: showSidebar ? "var(--acid)" : "var(--line)",
              }}
              title="Details"
            >
              {showSidebar ? <PanelRightClose size={12} /> : <PanelRight size={12} />}
            </button>

            {/* Export */}
            <button
              onClick={handleExport}
              disabled={exporting}
              aria-label="Export PNG"
              className="flex items-center gap-1.5 font-mono text-xs border border-line px-2.5 py-1.5 rounded-lg transition-colors hover:bg-elevated hover:border-line-strong disabled:opacity-40"
              style={{ color: "var(--fg)" }}
              title="Export PNG"
            >
              <Download size={11} style={{ color: "var(--acid)" }} />
              <span className="hidden lg:inline">{exporting ? "..." : "export PNG"}</span>
            </button>

            {/* Export GIF / WebM (Phase 13 §5) */}
            <button
              onClick={() => setExportOpen(true)}
              disabled={exporting}
              aria-label="Export animation (GIF or WebM)"
              className="flex items-center gap-1.5 font-mono text-xs border border-line px-2.5 py-1.5 rounded-lg transition-colors hover:bg-elevated hover:border-line-strong disabled:opacity-40"
              style={{ color: "var(--fg)" }}
              title="Export GIF or WebM"
            >
              <Film size={11} style={{ color: "var(--acid)" }} />
              <span className="hidden lg:inline">export GIF</span>
            </button>

            {/* Export standalone HTML visualization (replays this exact run) */}
            <button
              onClick={() =>
                downloadResultHtml(result, {
                  title: problemText?.split("\n")[0]?.trim() || result.pattern,
                })
              }
              aria-label="Download HTML visualization"
              className="flex items-center gap-1.5 font-mono text-xs border border-line px-2.5 py-1.5 rounded-lg transition-colors hover:bg-elevated hover:border-line-strong"
              style={{ color: "var(--fg)" }}
              title="Download a standalone HTML animation of this exact dry-run"
            >
              <FileCode2 size={11} style={{ color: "var(--acid)" }} />
              <span className="hidden lg:inline">export HTML</span>
            </button>
          </>
        }
      />

      {/* ── Keyboard hints ───────────────────────────────── */}
      <AnimatePresence>
        {showKeys && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute top-14 right-3 z-50 panel p-4 font-mono shadow-2xl"
            style={{ minWidth: 220 }}
          >
            <p className="text-[10px] uppercase tracking-widest mb-3" style={{ color: "var(--dim)" }}>
              keyboard shortcuts
            </p>
            {[["←", "previous step"], ["→", "next step"], ["space", "play / pause"], ["r", "reset"], ["b", "bookmark"]].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-6 mb-1.5">
                <kbd className="font-mono text-xs border border-line px-2 py-0.5 rounded bg-elevated" style={{ color: "var(--fg)" }}>
                  {key}
                </kbd>
                <span className="text-xs" style={{ color: "var(--dim)" }}>{label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Body ─────────────────────────────────────────── */}
      {splitMode ? (
        /* Split view: brute (left) vs optimal (right) */
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex items-center gap-2 px-3 pt-2 flex-shrink-0">
            <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
              split view
            </span>
            {approaches.brute && approaches.optimal && (
              <button
                onClick={() => setCompareOpen(true)}
                className="font-mono text-[11px] border border-line px-2 py-1 rounded-lg transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-acid"
                style={{ color: "var(--fg)" }}
              >
                Compare
              </button>
            )}
            <span className="ml-auto font-mono text-[10px]" style={{ color: "var(--dim)" }}>
              {split.focused} focused
            </span>
          </div>

          <div ref={stepAreaRef} className="flex-1 flex p-3 min-h-0">
            <div
              className="flex min-w-0"
              style={{ flex: `0 0 calc(${splitPct}% - 6px)`, paddingRight: 6 }}
            >
              <SplitPanel
                approach="brute"
                approachResult={approaches.brute ?? result}
                stepIndex={split.bruteStep}
                focused={split.focused === "brute"}
                onFocus={() => split.setFocused("brute")}
                doneEarly={
                  split.mode === "sync" &&
                  split.progress < 1 &&
                  split.bruteStep >= (approaches.brute?.dryRun.length ?? 1) - 1
                }
              >
                {split.focused === "brute" && renderReExplain("brute")}
              </SplitPanel>
            </div>
            <ResizeDivider
              label="Resize split panels"
              onDelta={(dx) => setSplitPct(splitPct + dx / 10)}
              onReset={() => setSplitPct(50)}
            />
            <div className="flex flex-1 min-w-0" style={{ paddingLeft: 6 }}>
              <SplitPanel
                approach="optimal"
                approachResult={approaches.optimal ?? result}
                stepIndex={split.optimalStep}
                focused={split.focused === "optimal"}
                onFocus={() => split.setFocused("optimal")}
                doneEarly={
                  split.mode === "sync" &&
                  split.progress < 1 &&
                  split.optimalStep >= (approaches.optimal?.dryRun.length ?? 1) - 1
                }
              >
                {split.focused === "optimal" && renderReExplain("optimal")}
              </SplitPanel>
            </div>
          </div>

          {/* Lower area: Code/Vars per approach + focused Notes/Chat */}
          <div className="flex-shrink-0 border-t border-line" style={{ background: "var(--surface)" }}>
            <div className="flex items-center gap-1 px-3 py-1.5">
              <button
                onClick={() => setSplitLowerOpen((v) => !v)}
                aria-expanded={splitLowerOpen}
                className="flex items-center gap-1.5 font-mono text-[11px] transition-colors focus-visible:outline-2 focus-visible:outline-acid rounded"
                style={{ color: "var(--fg)" }}
              >
                {splitLowerOpen ? <ChevronDown size={12} aria-hidden="true" /> : <ChevronRight size={12} aria-hidden="true" />}
                Show code
              </button>
              {splitLowerOpen && (
                <div className="flex items-center gap-1 ml-3" role="tablist" aria-label="Split lower panels">
                  {(
                    [
                      { id: "codeA", label: "Code A" },
                      { id: "codeB", label: "Code B" },
                      { id: "varsA", label: "Vars A" },
                      { id: "varsB", label: "Vars B" },
                      { id: "notes", label: "Notes" },
                      { id: "chat", label: "Chat" },
                    ] as Array<{ id: SplitTab; label: string }>
                  ).map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      aria-selected={splitTab === t.id}
                      onClick={() => setSplitTab(t.id)}
                      className="px-2 py-1 font-mono text-[11px] rounded transition-colors focus-visible:outline-2 focus-visible:outline-acid"
                      style={{
                        color: splitTab === t.id ? "var(--fg)" : "var(--dim)",
                        background: splitTab === t.id ? "var(--elevated)" : "transparent",
                        fontWeight: splitTab === t.id ? 700 : 400,
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}
              <span className="ml-auto font-mono text-[10px]" style={{ color: "var(--dim)" }}>
                {split.focused} focused
              </span>
            </div>
            {splitLowerOpen && (
              <div className="h-60 overflow-y-auto border-t border-line p-3">
                {splitTab === "codeA" && approaches.brute && (
                  <CodePanel
                    code={approaches.brute.code}
                    javaCode={approaches.brute.javaCode}
                    cppCode={approaches.brute.cppCode}
                    highlightStart={approaches.brute.dryRun[split.bruteStep]?.codeLineStart}
                    highlightEnd={approaches.brute.dryRun[split.bruteStep]?.codeLineEnd}
                  />
                )}
                {splitTab === "codeB" && approaches.optimal && (
                  <CodePanel
                    code={approaches.optimal.code}
                    javaCode={approaches.optimal.javaCode}
                    cppCode={approaches.optimal.cppCode}
                    highlightStart={approaches.optimal.dryRun[split.optimalStep]?.codeLineStart}
                    highlightEnd={approaches.optimal.dryRun[split.optimalStep]?.codeLineEnd}
                  />
                )}
                {splitTab === "varsA" &&
                  (approaches.brute?.dryRun[split.bruteStep]?.state.variables.length ? (
                    <VariablesPanel variables={approaches.brute.dryRun[split.bruteStep]?.state.variables ?? []} />
                  ) : (
                    <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>no variables tracked on this step.</p>
                  ))}
                {splitTab === "varsB" &&
                  (approaches.optimal?.dryRun[split.optimalStep]?.state.variables.length ? (
                    <VariablesPanel variables={approaches.optimal.dryRun[split.optimalStep]?.state.variables ?? []} />
                  ) : (
                    <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>no variables tracked on this step.</p>
                  ))}
                {splitTab === "notes" && (
                  <div className="panel p-3 max-w-xl">
                    <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                      note · {split.focused} step {focusedStep + 1}
                    </span>
                    <textarea
                      value={annotationsByApproach[split.focused][focusedStep] ?? ""}
                      onChange={(e) =>
                        setAnnotationsByApproach((prev) => ({
                          ...prev,
                          [split.focused]: { ...(prev[split.focused] ?? {}), [focusedStep]: e.target.value },
                        }))
                      }
                      placeholder="your notes for this step..."
                      rows={5}
                      className="mt-2 w-full bg-transparent border border-line rounded-lg font-mono text-xs p-2 resize-none outline-none placeholder:text-dim"
                      style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
                    />
                  </div>
                )}
                {splitTab === "chat" && focusedResult && (
                  <StepChat
                    embedded
                    active={splitTab === "chat"}
                    pattern={focusedResult.pattern}
                    stepDescription={focusedResult.dryRun[focusedStep]?.description ?? ""}
                    codeLines={focusedResult.code.split("\n")}
                    highlightStart={focusedResult.dryRun[focusedStep]?.codeLineStart}
                    highlightEnd={focusedResult.dryRun[focusedStep]?.codeLineEnd}
                    variables={focusedResult.dryRun[focusedStep]?.state.variables ?? []}
                    stepNumber={focusedStep + 1}
                  />
                )}
              </div>
            )}
          </div>
        </div>
      ) : isWide ? (
        /* Desktop: three columns (code | canvas | side, panes resizable) */
        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* Left: code */}
          <aside
            className="flex-shrink-0 p-2 min-h-0 flex flex-col"
            style={{ width: codePaneW }}
          >
            <CodePanel
              code={result.code}
              javaCode={result.javaCode}
              cppCode={result.cppCode}
              highlightStart={step.codeLineStart}
              highlightEnd={step.codeLineEnd}
            />
          </aside>
          <ResizeDivider
            label="Resize code panel"
            onDelta={(dx) => setCodePaneW(codePaneW + dx)}
            onReset={() => setCodePaneW(340)}
          />

          {/* Center: canvas hero + caption */}
          <section className="flex-1 min-w-0 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3 min-h-0">
              {CanvasCard}
              {CaptionCard}
            </div>
          </section>
          <ResizeDivider
            label="Resize side panel"
            onDelta={(dx) => setSidePaneW(sidePaneW - dx)}
            onReset={() => setSidePaneW(304)}
          />

          {/* Right: Variables | Notes | Chat */}
          <aside
            className="flex-shrink-0 flex flex-col min-h-0"
            style={{ width: sidePaneW }}
          >
            {SidePanel}
          </aside>
        </div>
      ) : (
        /* Below 1024px: tabs */
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="flex-shrink-0 flex border-b border-line">
            {([
              { id: "visual" as MobileTab, icon: <Layers size={13} />, label: "Visual" },
              { id: "code" as MobileTab, icon: <Code2 size={13} />, label: "Code" },
              { id: "vars" as MobileTab, icon: <ListOrdered size={13} />, label: "Vars" },
            ]).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setMobileTab(tab.id)}
                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 font-mono text-xs transition-colors border-b-2 -mb-px"
                style={{
                  color: mobileTab === tab.id ? "var(--fg)" : "var(--dim)",
                  borderColor: mobileTab === tab.id ? "var(--acid)" : "transparent",
                  fontWeight: mobileTab === tab.id ? 700 : 400,
                }}
              >
                {tab.icon}
                {tab.label}
              </button>
            ))}
          </div>

          {mobileTab === "visual" && (
            <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3 min-h-0">
              {CanvasCard}
              {CaptionCard}
            </div>
          )}
          {mobileTab === "code" && (
            <div className="flex-1 min-h-0 p-3">
              <CodePanel
                code={result.code}
                javaCode={result.javaCode}
                cppCode={result.cppCode}
                highlightStart={step.codeLineStart}
                highlightEnd={step.codeLineEnd}
              />
            </div>
          )}
          {mobileTab === "vars" && (
            <div className="flex-1 min-h-0 flex flex-col">
              {SidePanel}
            </div>
          )}
        </div>
      )}

      {/* ── Pinned bottom bar ────────────────────────────── */}
      {splitMode ? (
        <div className="flex items-stretch flex-shrink-0">
          <div className="flex-1 min-w-0">
            <StepControls
              currentStep={focusedStep}
              totalSteps={focusedResult?.dryRun.length ?? totalSteps}
              isPlaying={isPlaying}
              speedMs={speedMs}
              bookmarks={bookmarksByApproach[split.focused]}
              steps={focusedResult?.dryRun ?? result.dryRun}
              onPrev={handlePrev}
              onNext={handleNext}
              onPlayPause={handlePlayPause}
              onReset={handleReset}
              onSpeedChange={(ms) => setSpeedMs(ms)}
              onJump={handleJump}
              onToggleBookmark={toggleBookmark}
              progressPercent={split.mode === "sync" ? split.progress * 100 : undefined}
              onScrubRatio={split.mode === "sync" ? split.scrubTo : undefined}
              hideBookmarks={split.mode === "sync"}
            />
          </div>
          <div
            className="flex items-center px-2.5 border-l border-line flex-shrink-0"
            style={{ background: "var(--surface)" }}
            role="tablist"
            aria-label="Split playback mode"
          >
            {(["sync", "free"] as const).map((m) => (
              <button
                key={m}
                role="tab"
                aria-selected={split.mode === m}
                onClick={() => split.setModeDirect(m)}
                className="px-2.5 py-1 font-mono text-[11px] border -ml-px first:ml-0 first:rounded-l-lg last:rounded-r-lg transition-colors focus-visible:outline-2 focus-visible:outline-acid"
                style={{
                  borderColor: "var(--line)",
                  background: split.mode === m ? "var(--acid)" : "transparent",
                  color: split.mode === m ? "var(--ink)" : "var(--dim)",
                  fontWeight: split.mode === m ? 700 : 400,
                }}
              >
                {m === "sync" ? "Sync" : "Free"}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex items-stretch flex-shrink-0">
          {/* Predict score pill (X/Y correct) */}
          {predictMode && (
            <div
              className="flex items-center gap-1 px-2.5 border-r border-line flex-shrink-0 font-mono text-[11px]"
              style={{ background: "var(--surface)", color: "var(--dim)" }}
              aria-label={`Predict score ${predictScore.correct} of ${predictScore.total} correct`}
            >
              <span style={{ color: "var(--ok)", fontWeight: 700 }}>{predictScore.correct}</span>
              <span>/</span>
              <span>{predictScore.total}</span>
              <span className="hidden sm:inline ml-1">correct</span>
            </div>
          )}
          {/* Exam countdown pill */}
          {examMode && (
            <div
              className="flex items-center gap-1 px-2.5 border-r border-line flex-shrink-0 font-mono text-[11px]"
              style={{ background: "var(--surface)", color: "var(--dim)" }}
              aria-label={`Exam time remaining ${examLeft} seconds`}
              role="timer"
            >
              <Timer size={11} style={{ color: examLeft <= 10 ? "var(--bad)" : "var(--signal)" }} />
              <span style={{ color: examLeft <= 10 ? "var(--bad)" : "var(--fg)", fontWeight: 700 }}>{examLeft}s</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <StepControls
              currentStep={currentStep}
              totalSteps={totalSteps}
              isPlaying={isPlaying}
              speedMs={speedMs}
              bookmarks={bookmarks}
              steps={result.dryRun}
              onPrev={handlePrev}
              onNext={handleNext}
              onPlayPause={handlePlayPause}
              onReset={handleReset}
              onSpeedChange={(ms) => setSpeedMs(ms)}
              onJump={handleJump}
              onToggleBookmark={toggleBookmark}
            />
          </div>
        </div>
      )}

      <CompareDialog
        open={compareOpen}
        onOpenChange={setCompareOpen}
        brute={approaches.brute}
        optimal={approaches.optimal}
      />

      {/* ── Details drawer ───────────────────────────────── */}
      <AnimatePresence>
        {showSidebar && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-ink()/60"
              onClick={() => setShowSidebar(false)}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-0 right-0 bottom-0 z-50 w-[85vw] max-w-[340px] overflow-y-auto border-l border-line"
              style={{ background: "var(--surface)" }}
            >
              <div
                className="sticky top-0 flex items-center justify-between px-4 py-3 border-b border-line z-10"
                style={{ background: "var(--surface)" }}
              >
                <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                  details
                </span>
                <button onClick={() => setShowSidebar(false)} style={{ color: "var(--dim)" }} aria-label="Close details">
                  <X size={15} />
                </button>
              </div>
              <div className="p-3"><MetadataPanel result={result} /></div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ⚡ GIF / WebM export (Phase 13 §5) */}
      <ExportDialog
        open={exportOpen}
        onOpenChange={setExportOpen}
        getTarget={getExportTarget}
        goToStep={goToStepForExport}
        totalSteps={totalSteps}
        title={result.pattern}
        onExportingChange={handleExportingChange}
        onFinished={handleExportFinished}
      />
    </div>
    </MotionConfig>
  );
}
