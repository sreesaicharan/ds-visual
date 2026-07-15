import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Download, StickyNote, X, Star, Keyboard,
  PanelRight, PanelRightClose, Code2, Info, Layers,
  MessageSquare, Loader2, Eye,
} from "lucide-react";
import html2canvas from "html2canvas";
import type { AnalysisResult } from "@/lib/ai/types";
import type { Stats } from "@/hooks/useStats";
import { useIsMobile } from "@/hooks/use-mobile";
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
import { StepTimeline } from "@/components/StepTimeline";
import { MetadataPanel } from "@/components/MetadataPanel";
import { StepChat } from "@/components/StepChat";

type MobileTab = "viz" | "code" | "explain";

const BORDER = "1px solid rgba(255,255,255,0.1)";

interface Props {
  result: AnalysisResult | null;
  stats: Stats;
}

export function VisualizerPage({ result, stats }: Props) {
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();

  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1500);
  const [annotations, setAnnotations] = useState<Record<number, string>>({});
  const [showNote, setShowNote] = useState<Record<number, boolean>>({});
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());
  const [showSidebar, setShowSidebar] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showKeys, setShowKeys] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>("viz");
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
    if (!stepAreaRef.current || exporting) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(stepAreaRef.current, { backgroundColor: "#000", scale: 2 });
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
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#000" }}>
        <button onClick={() => setLocation("/")} className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          ← back
        </button>
      </div>
    );
  }

  const step = result.dryRun[currentStep];
  const state = step?.state ?? { arrays: [], hashmaps: [], linkedLists: [], trees: [], graphs: [], matrices: [], stacks: [], queues: [], variables: [] };
  const isBookmarked = bookmarks.has(currentStep);
  const noteOpen = !!showNote[currentStep];
  const hasNote = !!annotations[currentStep]?.trim();
  const codeLines = result.code.split("\n");

  /* ── Recall panel ───────────────────────────────────── */
  const RecallPanel = (
    <div className="border p-4 font-mono" style={{ borderColor: "rgba(255,255,255,0.18)", background: "rgba(255,255,255,0.025)" }}>
      <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.3)" }}>
        [RECALL MODE]
      </p>
      <p className="text-xs mb-3" style={{ color: "rgba(255,255,255,0.5)" }}>
        step <span style={{ color: "#fff" }}>[{String(currentStep + 1).padStart(2, "0")}]</span> — what do you predict happens next?
      </p>
      <textarea
        value={recallInput}
        onChange={(e) => setRecallInput(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) revealCurrentStep(); }}
        placeholder="I think the algorithm will..."
        className="w-full bg-transparent border font-mono text-xs text-white/70 p-2 resize-none outline-none mb-3"
        style={{ borderColor: "rgba(255,255,255,0.12)", caretColor: "#fff" }}
        rows={3}
        autoFocus
      />
      <div className="flex items-center gap-3">
        <button
          onClick={revealCurrentStep}
          className="font-mono text-xs px-4 py-2 font-bold transition-all"
          style={{ background: "#fff", color: "#000" }}
        >
          REVEAL STEP →
        </button>
        <button
          onClick={() => { setRecallInput(""); setRevealedSteps((p) => new Set([...p, currentStep])); }}
          className="font-mono text-xs transition-colors"
          style={{ color: "rgba(255,255,255,0.25)" }}
        >
          skip
        </button>
        <span className="ml-auto font-mono" style={{ color: "rgba(255,255,255,0.15)", fontSize: 10 }}>
          ctrl+↵ to reveal
        </span>
      </div>
    </div>
  );

  /* ── Step card ──────────────────────────────────────── */
  const StepCard = (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentStep}
        ref={stepAreaRef}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.12 }}
        className="relative border overflow-hidden"
        style={{ background: "rgba(255,255,255,0.025)", borderColor: "rgba(255,255,255,0.1)" }}
      >
        <div className="ghost-num absolute right-4 top-0 select-none pointer-events-none" style={{ opacity: 0.9 }}>
          {String(currentStep + 1).padStart(2, "0")}
        </div>

        <div className="relative z-10 p-3 sm:p-4">
          {/* Step number badge */}
          <div className="flex items-start gap-3">
            <span
              className="flex-shrink-0 font-mono text-xs border px-2 py-0.5 mt-0.5"
              style={{ borderColor: "rgba(255,255,255,0.25)", color: "rgba(255,255,255,0.6)" }}
            >
              {String(currentStep + 1).padStart(2, "0")}
            </span>

            {/* Description area */}
            <div className="flex-1 min-w-0">
              {!isStepRevealed ? RecallPanel : (
                <>
                  {/* Prediction comparison */}
                  {recallMode && savedPredictions[currentStep] && (
                    <div className="mb-3 border-l-2 pl-3" style={{ borderColor: "rgba(255,255,255,0.2)" }}>
                      <p className="font-mono uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.2)", fontSize: 9 }}>your prediction</p>
                      <p className="font-mono text-xs italic" style={{ color: "rgba(255,255,255,0.45)" }}>
                        {savedPredictions[currentStep]}
                      </p>
                    </div>
                  )}

                  <p className="font-mono text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.8)" }}>
                    {step.description}
                  </p>

                  {/* Alt explanation */}
                  <AnimatePresence>
                    {(altExplanations[currentStep] || pendingExplain.has(currentStep)) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 border-l-2 pl-3"
                        style={{ borderColor: "rgba(255,255,255,0.2)" }}
                      >
                        <p className="font-mono uppercase tracking-wider mb-1" style={{ color: "rgba(255,255,255,0.2)", fontSize: 9 }}>
                          {explainModes[currentStep] === "simpler" ? "↓ simpler" : "↑ technical"}
                        </p>
                        {pendingExplain.has(currentStep) ? (
                          <div className="flex items-center gap-2 font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
                            <Loader2 size={11} className="animate-spin" />
                            asking ai...
                          </div>
                        ) : (
                          <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.65)" }}>
                            {altExplanations[currentStep]}
                          </p>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Action row */}
                  <div className="flex items-center flex-wrap gap-x-4 gap-y-1 mt-3">
                    <button
                      onClick={() => toggleBookmark(currentStep)}
                      className="flex items-center gap-1.5 font-mono text-xs transition-all"
                      style={{ color: isBookmarked ? "#fff" : "rgba(255,255,255,0.2)" }}
                    >
                      <Star size={10} fill={isBookmarked ? "#fff" : "none"} />
                      {isBookmarked ? "bookmarked" : "bookmark"}
                    </button>
                    <button
                      onClick={() => setShowNote((p) => ({ ...p, [currentStep]: !p[currentStep] }))}
                      className="flex items-center gap-1.5 font-mono text-xs transition-colors"
                      style={{ color: hasNote ? "rgba(255,255,255,0.7)" : "rgba(255,255,255,0.2)" }}
                    >
                      <StickyNote size={10} />
                      {noteOpen ? "hide note" : hasNote ? "note*" : "add note"}
                    </button>
                    <div className="flex items-center gap-1.5 ml-auto">
                      <MessageSquare size={9} style={{ color: "rgba(255,255,255,0.15)" }} />
                      <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>re-explain:</span>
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
                            className="font-mono text-xs border px-2 py-0.5 transition-all disabled:opacity-40"
                            style={{
                              background: isActive ? "#fff" : "transparent",
                              borderColor: isActive ? "#fff" : "rgba(255,255,255,0.1)",
                              color: isActive ? "#000" : "rgba(255,255,255,0.35)",
                              fontWeight: isActive ? 700 : 400,
                            }}
                          >
                            {mode === "simpler" ? "↓ simpler" : "↑ technical"}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Annotation */}
                  <AnimatePresence>
                    {noteOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-2 relative"
                      >
                        <textarea
                          value={annotations[currentStep] ?? ""}
                          onChange={(e) => setAnnotations((p) => ({ ...p, [currentStep]: e.target.value }))}
                          placeholder="your notes for this step..."
                          rows={2}
                          className="w-full font-mono text-xs border p-2 resize-none outline-none"
                          style={{ background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.65)", caretColor: "#fff" }}
                        />
                        {annotations[currentStep] && (
                          <button
                            onClick={() => setAnnotations((p) => ({ ...p, [currentStep]: "" }))}
                            className="absolute top-2 right-2"
                            style={{ color: "rgba(255,255,255,0.2)" }}
                          >
                            <X size={10} />
                          </button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </>
              )}
            </div>
          </div>

          {/* Visualizers */}
          {isStepRevealed && (
            <div className="relative z-10 mt-4 space-y-4 overflow-x-auto">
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
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );

  /* ── Render ─────────────────────────────────────────── */
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#000", paddingBottom: isMobile ? 64 : 0, fontFamily: "var(--app-font-mono)" }}
    >
      {/* ── Header ───────────────────────────────────────── */}
      <header
        className="px-3 sm:px-4 py-2.5 flex-shrink-0 flex flex-wrap items-center gap-2"
        style={{ borderBottom: BORDER }}
      >
        <button
          onClick={() => { stopPlay(); setLocation("/"); }}
          className="flex items-center gap-1.5 font-mono text-xs transition-colors flex-shrink-0 group"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          <ArrowLeft size={12} className="group-hover:-translate-x-0.5 transition-transform" />
          back
        </button>

        <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.1)" }}>/</span>

        {/* Pattern */}
        <div className="flex items-center gap-2 border px-2 py-0.5 min-w-0" style={{ borderColor: "rgba(255,255,255,0.25)" }}>
          <span className="w-1.5 h-1.5 flex-shrink-0" style={{ background: "#fff" }} />
          <span className="font-mono text-xs font-bold truncate max-w-[30vw] sm:max-w-none" style={{ color: "#fff" }}>
            {result.pattern}
          </span>
        </div>

        {/* Complexity */}
        <span className="font-mono text-xs border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.5)" }}>
          T:{result.complexity.time}
        </span>
        <span className="hidden sm:inline font-mono text-xs border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.5)" }}>
          S:{result.complexity.space}
        </span>

        {/* Stats */}
        {stats.streak > 0 && (
          <span className="font-mono text-xs border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.35)" }}>
            streak:{stats.streak}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1.5">
          {/* Recall toggle */}
          <button
            onClick={toggleRecallMode}
            className="font-mono text-xs border px-2 py-1 transition-all"
            style={{
              background: recallMode ? "#fff" : "transparent",
              borderColor: recallMode ? "#fff" : "rgba(255,255,255,0.15)",
              color: recallMode ? "#000" : "rgba(255,255,255,0.35)",
              fontWeight: recallMode ? 700 : 400,
            }}
            title="Guess before reveal"
          >
            <Eye size={11} className="inline mr-1" />
            RECALL
          </button>

          {/* Keyboard */}
          <button
            onClick={() => setShowKeys((v) => !v)}
            className="p-1.5 border transition-all hidden sm:flex"
            style={{
              background: showKeys ? "#fff" : "transparent",
              borderColor: showKeys ? "#fff" : "rgba(255,255,255,0.1)",
              color: showKeys ? "#000" : "rgba(255,255,255,0.3)",
            }}
            title="Keyboard shortcuts"
          >
            <Keyboard size={12} />
          </button>

          {/* Code toggle (desktop) */}
          {!isMobile && (
            <button
              onClick={() => setShowCode((v) => !v)}
              className="p-1.5 border transition-all"
              style={{
                background: showCode ? "#fff" : "transparent",
                borderColor: showCode ? "#fff" : "rgba(255,255,255,0.1)",
                color: showCode ? "#000" : "rgba(255,255,255,0.3)",
              }}
              title="Toggle code panel"
            >
              <Code2 size={12} />
            </button>
          )}

          {/* Sidebar */}
          <button
            onClick={() => setShowSidebar((v) => !v)}
            className="p-1.5 border transition-all"
            style={{
              background: showSidebar ? "#fff" : "transparent",
              borderColor: showSidebar ? "#fff" : "rgba(255,255,255,0.1)",
              color: showSidebar ? "#000" : "rgba(255,255,255,0.3)",
            }}
            title="Details sidebar"
          >
            {showSidebar ? <PanelRightClose size={12} /> : <PanelRight size={12} />}
          </button>

          {/* Export */}
          <button
            onClick={handleExport}
            disabled={exporting}
            className="hidden sm:flex items-center gap-1.5 font-mono text-xs border px-2.5 py-1.5 transition-all disabled:opacity-30"
            style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.35)" }}
          >
            <Download size={11} />
            {exporting ? "..." : "export"}
          </button>

          <StepControls
            currentStep={currentStep}
            totalSteps={totalSteps}
            isPlaying={isPlaying}
            speedMs={speedMs}
            onPrev={handlePrev}
            onNext={handleNext}
            onPlayPause={handlePlayPause}
            onReset={handleReset}
            onSpeedChange={(ms) => setSpeedMs(ms)}
          />
        </div>
      </header>

      {/* ── Keyboard hints ───────────────────────────────── */}
      <AnimatePresence>
        {showKeys && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="absolute top-12 right-4 z-50 border p-4 font-mono"
            style={{ background: "#000", borderColor: "rgba(255,255,255,0.2)", boxShadow: "0 8px 32px rgba(0,0,0,0.8)", minWidth: 220 }}
          >
            <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.3)" }}>
              keyboard shortcuts
            </p>
            {[["←", "previous step"], ["→", "next step"], ["space", "play / pause"], ["r", "reset"], ["b", "bookmark"]].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-6 mb-1.5">
                <kbd className="font-mono text-xs border px-2 py-0.5" style={{ background: "rgba(255,255,255,0.07)", borderColor: "rgba(255,255,255,0.15)", color: "#fff" }}>
                  {key}
                </kbd>
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>{label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Body ─────────────────────────────────────────── */}
      {isMobile ? (
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
            {mobileTab === "viz" && (
              <>
                {StepCard}
                {isStepRevealed && (
                  <StepChat
                    pattern={result.pattern}
                    stepDescription={step.description}
                    codeLines={codeLines}
                    highlightStart={step.codeLineStart}
                    highlightEnd={step.codeLineEnd}
                    variables={state.variables}
                    stepNumber={currentStep + 1}
                  />
                )}
                <VariablesPanel variables={state.variables} />
              </>
            )}
            {mobileTab === "code" && (
              <div style={{ height: "calc(100vh - 220px)" }}>
                <CodePanel code={result.code} javaCode={result.javaCode} cppCode={result.cppCode} highlightStart={step.codeLineStart} highlightEnd={step.codeLineEnd} />
              </div>
            )}
            {mobileTab === "explain" && <MetadataPanel result={result} />}
          </div>
          <StepTimeline currentStep={currentStep} totalSteps={totalSteps} bookmarks={bookmarks} steps={result.dryRun} onJump={handleJump} />
        </div>
      ) : (
        <div className="flex-1 flex overflow-hidden min-h-0">
          <div className="flex-1 flex flex-col overflow-hidden min-w-0">
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-3">
              {StepCard}

              {/* Inline step chat */}
              {isStepRevealed && (
                <StepChat
                  pattern={result.pattern}
                  stepDescription={step.description}
                  codeLines={codeLines}
                  highlightStart={step.codeLineStart}
                  highlightEnd={step.codeLineEnd}
                  variables={state.variables}
                  stepNumber={currentStep + 1}
                />
              )}

              <VariablesPanel variables={state.variables} />

              {/* Code panel toggle */}
              <AnimatePresence initial={false}>
                {showCode && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 300, opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.18 }}
                    style={{ flexShrink: 0, overflow: "hidden" }}
                  >
                    <div style={{ height: 300 }}>
                      <CodePanel code={result.code} javaCode={result.javaCode} cppCode={result.cppCode} highlightStart={step.codeLineStart} highlightEnd={step.codeLineEnd} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!showCode && (
                <button
                  onClick={() => setShowCode(true)}
                  className="flex items-center justify-center gap-2 py-2.5 font-mono text-xs transition-all border"
                  style={{ borderColor: "rgba(255,255,255,0.08)", borderStyle: "dashed", color: "rgba(255,255,255,0.2)" }}
                >
                  <Code2 size={11} />
                  show code
                </button>
              )}
            </div>

            <StepTimeline currentStep={currentStep} totalSteps={totalSteps} bookmarks={bookmarks} steps={result.dryRun} onJump={handleJump} />
          </div>

          {/* Desktop sidebar */}
          <AnimatePresence>
            {showSidebar && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 276, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex-shrink-0 overflow-hidden"
                style={{ borderLeft: BORDER }}
              >
                <div className="w-[276px] h-full overflow-y-auto p-3">
                  <MetadataPanel result={result} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── Mobile tabs ──────────────────────────────────── */}
      {isMobile && (
        <div
          className="fixed bottom-0 left-0 right-0 z-30 flex items-stretch"
          style={{ background: "#000", borderTop: BORDER }}
        >
          {([
            { id: "viz" as MobileTab, icon: <Layers size={16} />, label: "viz" },
            { id: "code" as MobileTab, icon: <Code2 size={16} />, label: "code" },
            { id: "explain" as MobileTab, icon: <Info size={16} />, label: "info" },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMobileTab(tab.id)}
              className="flex-1 flex flex-col items-center justify-center py-2.5 gap-1 font-mono text-xs transition-all"
              style={{
                color: mobileTab === tab.id ? "#fff" : "rgba(255,255,255,0.25)",
                background: mobileTab === tab.id ? "rgba(255,255,255,0.05)" : "transparent",
                borderTop: mobileTab === tab.id ? "2px solid #fff" : "2px solid transparent",
              }}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* ── Mobile sidebar drawer ─────────────────────────── */}
      {isMobile && (
        <AnimatePresence>
          {showSidebar && (
            <>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40" style={{ background: "rgba(0,0,0,0.6)" }} onClick={() => setShowSidebar(false)} />
              <motion.div
                initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
                transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-0 right-0 bottom-0 z-50 w-[85vw] max-w-[310px] overflow-y-auto"
                style={{ background: "#000", borderLeft: BORDER }}
              >
                <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: BORDER }}>
                  <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>details</span>
                  <button onClick={() => setShowSidebar(false)} style={{ color: "rgba(255,255,255,0.3)" }}><X size={15} /></button>
                </div>
                <div className="p-3"><MetadataPanel result={result} /></div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
