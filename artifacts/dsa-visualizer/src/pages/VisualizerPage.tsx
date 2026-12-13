import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { EASE_OUT } from "@/lib/motion";
import {
  ArrowLeft, Download, StickyNote, X, Keyboard,
  PanelRight, PanelRightClose, Code2, Layers,
  MessageSquare, Loader2, Eye, Flame, ListOrdered,
} from "lucide-react";
import html2canvas from "html2canvas";
import type { AnalysisResult } from "@/lib/ai/types";
import type { Stats } from "@/hooks/useStats";
import { explainStep, type ExplainMode } from "@/lib/ai/explainStep";
import { ArrayVisualizer } from "@/components/ArrayVisualizer";
import { HashMapVisualizer } from "@/components/HashMapVisualizer";
import { LinkedListVisualizer } from "@/components/LinkedListVisualizer";
import { TreeVisualizer } from "@/components/TreeVisualizer";
import { GraphVisualizer } from "@/components/GraphVisualizer";
import { MatrixVisualizer } from "@/components/MatrixVisualizer";
import { StackVisualizer, QueueVisualizer } from "@/components/StackQueueVisualizer";
import { CodePanel } from "@/components/CodePanel";
import { VariablesPanel } from "@/components/VariablesPanel";
import { StepControls } from "@/components/StepControls";
import { MetadataPanel } from "@/components/MetadataPanel";
import { StepChat } from "@/components/StepChat";

type MobileTab = "visual" | "code" | "vars";
type SideTab = "vars" | "notes" | "chat";

interface Props {
  result: AnalysisResult | null;
  stats: Stats;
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

export function VisualizerPage({ result, stats }: Props) {
  const [, setLocation] = useLocation();
  const isWide = useIsWide();

  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1500);
  const [annotations, setAnnotations] = useState<Record<number, string>>({});
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());
  const [showSidebar, setShowSidebar] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [exporting, setExporting] = useState(false);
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

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepAreaRef = useRef<HTMLDivElement>(null);
  const totalSteps = result?.dryRun.length ?? 0;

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
    if (!isPlaying) return;
    intervalRef.current = setInterval(() => {
      setCurrentStep((s) => {
        if (s >= totalSteps - 1) { stopPlay(); return s; }
        return s + 1;
      });
    }, speedMs);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isPlaying, speedMs, totalSteps, stopPlay]);

  /* ── Nav ────────────────────────────────────────────── */
  const handleNext = useCallback(() => { stopPlay(); setCurrentStep((s) => Math.min(s + 1, totalSteps - 1)); }, [stopPlay, totalSteps]);
  const handlePrev = useCallback(() => { stopPlay(); setCurrentStep((s) => Math.max(s - 1, 0)); }, [stopPlay]);
  const handleReset = useCallback(() => { stopPlay(); setCurrentStep(0); }, [stopPlay]);
  const handleJump = useCallback((i: number) => { stopPlay(); setCurrentStep(i); }, [stopPlay]);
  const handlePlayPause = useCallback(() => {
    if (isPlaying) { stopPlay(); return; }
    if (currentStep >= totalSteps - 1) setCurrentStep(0);
    setIsPlaying(true);
  }, [isPlaying, stopPlay, currentStep, totalSteps]);

  /* ── Keyboard ───────────────────────────────────────── */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === "ArrowRight") { e.preventDefault(); handleNext(); }
      if (e.key === "ArrowLeft") { e.preventDefault(); handlePrev(); }
      if (e.key === " ") { e.preventDefault(); handlePlayPause(); }
      if (e.key === "r" || e.key === "R") handleReset();
      if (e.key === "b" || e.key === "B") toggleBookmark(currentStep);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handleNext, handlePrev, handlePlayPause, handleReset, currentStep]);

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
      const canvas = await html2canvas(target, { backgroundColor: "#000", scale: 2 });
      const link = document.createElement("a");
      link.download = `dsa-step-${currentStep + 1}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } finally { setExporting(false); }
  }

  function toggleBookmark(i: number) {
    setBookmarks((prev) => { const next = new Set(prev); next.has(i) ? next.delete(i) : next.add(i); return next; });
  }

  /* ── Recall helpers ─────────────────────────────────── */
  function toggleRecallMode() {
    if (recallMode) {
      setRecallMode(false);
      setRevealedSteps(new Set());
      setSavedPredictions({});
    } else {
      setRecallMode(true);
      setRevealedSteps(new Set([0]));
    }
  }

  function revealCurrentStep() {
    if (recallInput.trim()) {
      setSavedPredictions((p) => ({ ...p, [currentStep]: recallInput.trim() }));
    }
    setRecallInput("");
    setRevealedSteps((p) => new Set([...p, currentStep]));
  }

  const isStepRevealed = !recallMode || revealedSteps.has(currentStep);

  /* ── Explain step ───────────────────────────────────── */
  async function handleExplainStep(stepIdx: number, mode: ExplainMode) {
    if (!result || pendingExplain.has(stepIdx)) return;
    setPendingExplain((p) => { const s = new Set(p); s.add(stepIdx); return s; });
    setExplainModes((p) => ({ ...p, [stepIdx]: mode }));
    try {
      const explanation = await explainStep(result.dryRun[stepIdx].description, result.pattern, mode);
      setAltExplanations((p) => ({ ...p, [stepIdx]: explanation }));
    } catch { /* silently fail */ }
    finally { setPendingExplain((p) => { const s = new Set(p); s.delete(stepIdx); return s; }); }
  }

  /* ── Guard ──────────────────────────────────────────── */
  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "var(--ink)" }}>
        <button onClick={() => setLocation("/")} className="font-mono text-xs transition-colors" style={{ color: "var(--dim)" }}>
          ← back
        </button>
      </div>
    );
  }

  const step = result.dryRun[currentStep];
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
          <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
            state
          </span>
          <span
            className="font-mono text-[10px] border border-line px-1.5 py-px rounded"
            style={{ color: "var(--dim)" }}
          >
            step {currentStep + 1}/{totalSteps}
          </span>
        </div>

        {isStepRevealed ? (
          <div className="flex-1 flex items-center justify-center overflow-x-auto min-h-0">
            <div className="flex flex-col gap-4">
              {(state.arrays?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-6">{state.arrays.map((arr, i) => <ArrayVisualizer key={`arr-${arr.name}-${i}`} arrayState={arr} />)}</div>
              )}
              {(state.hashmaps?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-6">{state.hashmaps.map((hm, i) => <HashMapVisualizer key={`hm-${hm.name}-${i}`} hashMapState={hm} />)}</div>
              )}
              {(state.linkedLists?.length ?? 0) > 0 && (
                <div className="flex flex-col gap-4">{state.linkedLists.map((ll, i) => <LinkedListVisualizer key={`ll-${ll.name}-${i}`} listState={ll} />)}</div>
              )}
              {(state.trees?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-6">{state.trees.map((t, i) => <TreeVisualizer key={`tree-${t.name}-${i}`} treeState={t} />)}</div>
              )}
              {(state.graphs?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-6">{state.graphs.map((g, i) => <GraphVisualizer key={`graph-${g.name}-${i}`} graphState={g} />)}</div>
              )}
              {(state.matrices?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-6">{state.matrices.map((m, i) => <MatrixVisualizer key={`mat-${m.name}-${i}`} matrixState={m} />)}</div>
              )}
              {(state.stacks?.length ?? 0) > 0 && (
                <div className="flex flex-wrap gap-8">{state.stacks.map((s, i) => <StackVisualizer key={`stack-${s.name}-${i}`} stackState={s} />)}</div>
              )}
              {(state.queues?.length ?? 0) > 0 && (
                <div className="flex flex-col gap-4">{state.queues.map((q, i) => <QueueVisualizer key={`queue-${q.name}-${i}`} queueState={q} />)}</div>
              )}
            </div>
          </div>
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
      {!isStepRevealed ? RecallPanel : (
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
                className="text-sm leading-relaxed"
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
  ];

  const SidePanel = (
    <div className="flex flex-col flex-1 min-h-0">
      <div className="flex-shrink-0 flex border-b border-line">
        {sideTabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setSideTab(t.id)}
            className="flex-1 px-2 py-2.5 font-mono text-[11px] transition-colors border-b-2 -mb-px"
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
          <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>
            no variables tracked on this step.
          </p>
        ) : (
          <>
            <p className="font-mono text-[10px] uppercase tracking-widest mb-2" style={{ color: "var(--dim)" }}>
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
            <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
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
            rows={6}
            className="w-full bg-transparent border border-line rounded-lg font-mono text-xs p-2 resize-none outline-none placeholder:text-dim"
            style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
          />
          <p className="font-mono text-[10px] mt-2" style={{ color: "var(--dim)" }}>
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
    </div>
  );

  /* ── Render ─────────────────────────────────────────── */
  return (
    <div
      className="relative h-screen flex flex-col overflow-hidden"
      style={{ background: "var(--ink)" }}
    >
      {/* ── Header ───────────────────────────────────────── */}
      <header className="px-3 sm:px-4 py-2 flex-shrink-0 flex items-center gap-2 border-b border-line">
        <button
          onClick={() => { stopPlay(); setLocation("/"); }}
          aria-label="Back to analyze"
          title="Back to analyze"
          className="flex items-center gap-1.5 font-mono text-xs transition-colors flex-shrink-0 group"
          style={{ color: "var(--dim)" }}
        >
          <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="hidden sm:inline">back</span>
        </button>

        <span className="font-mono text-xs" style={{ color: "var(--dim)" }}>/</span>

        {/* Title */}
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-1.5 h-1.5 flex-shrink-0 rounded-full" style={{ background: "var(--acid)" }} />
          <h1 className="text-sm font-semibold truncate min-w-0" style={{ color: "var(--fg)" }}>
            {result.pattern}
          </h1>
        </div>

        {/* Complexity pills (already shown pre-redesign) */}
        <span className="hidden md:inline flex-shrink-0 font-mono text-[11px] border border-line px-2 py-0.5 rounded-lg" style={{ color: "var(--dim)" }}>
          T:{result.complexity.time}
        </span>
        <span className="hidden lg:inline flex-shrink-0 font-mono text-[11px] border border-line px-2 py-0.5 rounded-lg" style={{ color: "var(--dim)" }}>
          S:{result.complexity.space}
        </span>

        {/* Streak pill (already shown pre-redesign) */}
        {stats.streak > 0 && (
          <span className="hidden sm:flex flex-shrink-0 items-center gap-1 font-mono text-[11px] border border-line px-2 py-0.5 rounded-lg" style={{ color: "var(--signal)" }}>
            <Flame size={10} />
            {stats.streak}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1.5">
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
            <span className="hidden sm:inline">RECALL</span>
          </button>

          {/* Keyboard */}
          <button
            onClick={() => setShowKeys((v) => !v)}
            aria-label="Keyboard shortcuts"
            className="p-1.5 border border-line rounded-lg transition-all hidden sm:flex"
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
            <span className="hidden sm:inline">{exporting ? "..." : "export PNG"}</span>
          </button>
        </div>
      </header>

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
      {isWide ? (
        /* Desktop: three columns */
        <div className="flex-1 flex overflow-hidden min-h-0">
          {/* Left: code */}
          <aside className="w-80 xl:w-[360px] flex-shrink-0 border-r border-line p-2 min-h-0 flex flex-col">
            <CodePanel
              code={result.code}
              javaCode={result.javaCode}
              cppCode={result.cppCode}
              highlightStart={step.codeLineStart}
              highlightEnd={step.codeLineEnd}
            />
          </aside>

          {/* Center: canvas hero + caption */}
          <section className="flex-1 min-w-0 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3 min-h-0">
              {CanvasCard}
              {CaptionCard}
            </div>
          </section>

          {/* Right: Variables | Notes | Chat */}
          <aside className="w-72 xl:w-[304px] flex-shrink-0 border-l border-line flex flex-col min-h-0">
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

      {/* ── Details drawer ───────────────────────────────── */}
      <AnimatePresence>
        {showSidebar && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-ink/60"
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
    </div>
  );
}
