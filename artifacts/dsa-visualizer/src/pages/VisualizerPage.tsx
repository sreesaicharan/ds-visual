import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Download, StickyNote, X, Star, Keyboard,
  PanelRight, PanelRightClose, Code2, Info, Flame, Zap,
  Trophy, Layers, MessageSquare, Loader2,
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

type MobileTab = "viz" | "code" | "explain";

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

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepAreaRef = useRef<HTMLDivElement>(null);
  const totalSteps = result?.dryRun.length ?? 0;

  /* ── Play / stop ──────────────────────────────────────────── */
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

  /* ── Nav handlers ─────────────────────────────────────────── */
  const handleNext = useCallback(() => { stopPlay(); setCurrentStep((s) => Math.min(s + 1, totalSteps - 1)); }, [stopPlay, totalSteps]);
  const handlePrev = useCallback(() => { stopPlay(); setCurrentStep((s) => Math.max(s - 1, 0)); }, [stopPlay]);
  const handleReset = useCallback(() => { stopPlay(); setCurrentStep(0); }, [stopPlay]);
  const handleJump = useCallback((i: number) => { stopPlay(); setCurrentStep(i); }, [stopPlay]);
  const handlePlayPause = useCallback(() => {
    if (isPlaying) { stopPlay(); return; }
    if (currentStep >= totalSteps - 1) setCurrentStep(0);
    setIsPlaying(true);
  }, [isPlaying, stopPlay, currentStep, totalSteps]);

  /* ── Keyboard shortcuts ───────────────────────────────────── */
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

  /* ── Export ───────────────────────────────────────────────── */
  async function handleExport() {
    if (!stepAreaRef.current || exporting) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(stepAreaRef.current, { backgroundColor: "#060a14", scale: 2 });
      const link = document.createElement("a");
      link.download = `dsa-step-${currentStep + 1}.png`;
      link.href = canvas.toDataURL();
      link.click();
    } finally {
      setExporting(false);
    }
  }

  /* ── Bookmarks ────────────────────────────────────────────── */
  function toggleBookmark(i: number) {
    setBookmarks((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }

  /* ── Explain differently ──────────────────────────────────── */
  async function handleExplainStep(stepIdx: number, mode: ExplainMode) {
    if (!result || pendingExplain.has(stepIdx)) return;
    setPendingExplain((p) => { const s = new Set(p); s.add(stepIdx); return s; });
    setExplainModes((p) => ({ ...p, [stepIdx]: mode }));
    try {
      const explanation = await explainStep(result.dryRun[stepIdx].description, result.pattern, mode);
      setAltExplanations((p) => ({ ...p, [stepIdx]: explanation }));
    } catch {
      /* silently fail */
    } finally {
      setPendingExplain((p) => { const s = new Set(p); s.delete(stepIdx); return s; });
    }
  }

  /* ── Guards ───────────────────────────────────────────────── */
  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#060a14" }}>
        <button onClick={() => setLocation("/")} className="text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>
          ← Back
        </button>
      </div>
    );
  }

  const step = result.dryRun[currentStep];
  const state = step?.state ?? { arrays: [], hashmaps: [], linkedLists: [], trees: [], graphs: [], matrices: [], stacks: [], queues: [], variables: [] };
  const isBookmarked = bookmarks.has(currentStep);
  const noteOpen = !!showNote[currentStep];
  const hasNote = !!annotations[currentStep]?.trim();

  /* ── Shared step card content ─────────────────────────────── */
  const StepCardContent = (
    <AnimatePresence mode="wait">
      <motion.div
        key={currentStep}
        ref={stepAreaRef}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        transition={{ duration: 0.15 }}
        className="relative rounded-2xl p-3 sm:p-4 overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.018)",
          border: "1px solid rgba(255,255,255,0.07)",
        }}
      >
        {/* Ghost step number */}
        <div
          className="ghost-num absolute right-4 top-0 select-none pointer-events-none"
          style={{ opacity: 0.9 }}
        >
          {String(currentStep + 1).padStart(2, "0")}
        </div>

        {/* Step header */}
        <div className="flex items-start gap-3 relative z-10">
          <div
            className="flex-shrink-0 font-mono text-xs px-2 py-0.5 rounded-md mt-0.5"
            style={{ background: "rgba(20,184,166,0.12)", color: "#2dd4bf", border: "1px solid rgba(20,184,166,0.18)" }}
          >
            {String(currentStep + 1).padStart(2, "0")}
          </div>

          <div className="flex-1 min-w-0">
            {/* Original description */}
            <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.78)" }}>
              {step.description}
            </p>

            {/* Alt explanation */}
            <AnimatePresence>
              {(altExplanations[currentStep] || pendingExplain.has(currentStep)) && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-2 rounded-xl px-3 py-2.5"
                  style={{
                    background: "rgba(20,184,166,0.05)",
                    border: "1px solid rgba(20,184,166,0.18)",
                  }}
                >
                  <p
                    className="font-mono text-xs mb-1.5"
                    style={{ color: "rgba(20,184,166,0.6)" }}
                  >
                    {explainModes[currentStep] === "simpler" ? "↓ Simpler" : "↑ Technical"}
                  </p>
                  {pendingExplain.has(currentStep) ? (
                    <div className="flex items-center gap-2">
                      <Loader2 size={12} className="animate-spin" style={{ color: "#2dd4bf" }} />
                      <span className="text-xs" style={{ color: "rgba(255,255,255,0.35)" }}>
                        Asking AI…
                      </span>
                    </div>
                  ) : (
                    <p className="text-sm" style={{ color: "rgba(255,255,255,0.7)" }}>
                      {altExplanations[currentStep]}
                    </p>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Actions row */}
            <div className="flex items-center flex-wrap gap-x-3 gap-y-1 mt-2">
              <button
                onClick={() => toggleBookmark(currentStep)}
                className="flex items-center gap-1.5 text-xs transition-all"
                style={{ color: isBookmarked ? "#fbbf24" : "rgba(255,255,255,0.25)" }}
              >
                <Star size={11} fill={isBookmarked ? "#fbbf24" : "none"} />
                {isBookmarked ? "Bookmarked" : "Bookmark"}
              </button>

              <button
                onClick={() => setShowNote((p) => ({ ...p, [currentStep]: !p[currentStep] }))}
                className="flex items-center gap-1.5 text-xs transition-colors"
                style={{ color: hasNote ? "#f472b6" : "rgba(255,255,255,0.25)" }}
              >
                <StickyNote size={11} />
                {noteOpen ? "Hide note" : hasNote ? "Note ✎" : "Add note"}
              </button>

              {/* Explain differently */}
              <div className="flex items-center gap-1 ml-auto">
                <MessageSquare size={10} style={{ color: "rgba(255,255,255,0.2)" }} />
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>Re-explain:</span>
                <button
                  onClick={() => {
                    if (altExplanations[currentStep] && explainModes[currentStep] === "simpler") {
                      setAltExplanations((p) => { const n = { ...p }; delete n[currentStep]; return n; });
                    } else {
                      handleExplainStep(currentStep, "simpler");
                    }
                  }}
                  disabled={pendingExplain.has(currentStep)}
                  className="text-xs px-2 py-0.5 rounded-lg transition-all disabled:opacity-40"
                  style={{
                    background: altExplanations[currentStep] && explainModes[currentStep] === "simpler"
                      ? "rgba(20,184,166,0.15)"
                      : "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: altExplanations[currentStep] && explainModes[currentStep] === "simpler"
                      ? "#2dd4bf"
                      : "rgba(255,255,255,0.4)",
                  }}
                >
                  Simpler ↓
                </button>
                <button
                  onClick={() => {
                    if (altExplanations[currentStep] && explainModes[currentStep] === "technical") {
                      setAltExplanations((p) => { const n = { ...p }; delete n[currentStep]; return n; });
                    } else {
                      handleExplainStep(currentStep, "technical");
                    }
                  }}
                  disabled={pendingExplain.has(currentStep)}
                  className="text-xs px-2 py-0.5 rounded-lg transition-all disabled:opacity-40"
                  style={{
                    background: altExplanations[currentStep] && explainModes[currentStep] === "technical"
                      ? "rgba(20,184,166,0.15)"
                      : "rgba(255,255,255,0.04)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: altExplanations[currentStep] && explainModes[currentStep] === "technical"
                      ? "#2dd4bf"
                      : "rgba(255,255,255,0.4)",
                  }}
                >
                  Technical ↑
                </button>
              </div>
            </div>

            {/* Annotation textarea */}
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
                    placeholder="Your notes for this step…"
                    rows={2}
                    className="w-full font-mono text-xs rounded-xl px-3 py-2 resize-none outline-none"
                    style={{
                      background: "rgba(244,114,182,0.05)",
                      border: "1px solid rgba(244,114,182,0.2)",
                      color: "rgba(255,255,255,0.65)",
                      caretColor: "#f472b6",
                    }}
                  />
                  {annotations[currentStep] && (
                    <button
                      onClick={() => setAnnotations((p) => ({ ...p, [currentStep]: "" }))}
                      className="absolute top-2 right-2 opacity-50 hover:opacity-100"
                      style={{ color: "rgba(255,255,255,0.5)" }}
                    >
                      <X size={11} />
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Visualizers */}
        <div className="relative z-10 mt-4 space-y-4 overflow-x-auto">
          {(state.arrays?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-4 sm:gap-6">
              {state.arrays.map((arr, i) => <ArrayVisualizer key={`arr-${arr.name}-${i}`} arrayState={arr} />)}
            </div>
          )}
          {(state.hashmaps?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">
              {state.hashmaps.map((hm, i) => <HashMapVisualizer key={`hm-${hm.name}-${i}`} hashMapState={hm} />)}
            </div>
          )}
          {(state.linkedLists?.length ?? 0) > 0 && (
            <div className="flex flex-col gap-4">
              {state.linkedLists.map((ll, i) => <LinkedListVisualizer key={`ll-${ll.name}-${i}`} listState={ll} />)}
            </div>
          )}
          {(state.trees?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">
              {state.trees.map((t, i) => <TreeVisualizer key={`tree-${t.name}-${i}`} treeState={t} />)}
            </div>
          )}
          {(state.graphs?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">
              {state.graphs.map((g, i) => <GraphVisualizer key={`graph-${g.name}-${i}`} graphState={g} />)}
            </div>
          )}
          {(state.matrices?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-6">
              {state.matrices.map((m, i) => <MatrixVisualizer key={`mat-${m.name}-${i}`} matrixState={m} />)}
            </div>
          )}
          {(state.stacks?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-8">
              {state.stacks.map((s, i) => <StackVisualizer key={`stack-${s.name}-${i}`} stackState={s} />)}
            </div>
          )}
          {(state.queues?.length ?? 0) > 0 && (
            <div className="flex flex-col gap-4">
              {state.queues.map((q, i) => <QueueVisualizer key={`queue-${q.name}-${i}`} queueState={q} />)}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );

  /* ── Render ───────────────────────────────────────────────── */
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "#060a14", paddingBottom: isMobile ? 64 : 0 }}
    >
      {/* ── Header ────────────────────────────────────────────── */}
      <header
        className="px-3 sm:px-4 py-2.5 flex-shrink-0 flex flex-wrap items-center gap-2 sm:gap-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.055)" }}
      >
        <button
          onClick={() => { stopPlay(); setLocation("/"); }}
          className="flex items-center gap-1.5 text-sm transition-colors group flex-shrink-0"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="font-mono text-xs hidden sm:inline">back</span>
        </button>

        <div className="w-px h-4 hidden sm:block" style={{ background: "rgba(255,255,255,0.07)" }} />

        {/* Pattern badge */}
        <div
          className="flex items-center gap-2 px-2.5 py-1 rounded-lg min-w-0"
          style={{ background: "rgba(20,184,166,0.08)", border: "1px solid rgba(20,184,166,0.18)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "#14b8a6", boxShadow: "0 0 6px #14b8a6" }} />
          <span className="text-sm font-semibold truncate max-w-[35vw] sm:max-w-none" style={{ color: "#5eead4" }}>
            {result.pattern}
          </span>
        </div>

        {/* Bookmarks counter */}
        {bookmarks.size > 0 && (
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg flex-shrink-0"
            style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.15)" }}
          >
            <Star size={11} fill="#fbbf24" style={{ color: "#fbbf24" }} />
            <span className="font-mono text-xs" style={{ color: "#fbbf24" }}>{bookmarks.size}</span>
          </div>
        )}

        {/* Stats pills */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {stats.streak > 0 && (
            <div
              className="flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{ background: "rgba(251,146,60,0.1)", border: "1px solid rgba(251,146,60,0.2)" }}
            >
              <Flame size={10} style={{ color: "#fb923c" }} />
              <span className="font-mono text-xs font-semibold" style={{ color: "#fb923c" }}>{stats.streak}</span>
            </div>
          )}
          {stats.xp > 0 && (
            <div
              className="hidden sm:flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{ background: "rgba(20,184,166,0.08)", border: "1px solid rgba(20,184,166,0.15)" }}
            >
              <Zap size={10} style={{ color: "#2dd4bf" }} />
              <span className="font-mono text-xs font-semibold" style={{ color: "#2dd4bf" }}>{stats.xp} XP</span>
            </div>
          )}
          {stats.solved > 0 && (
            <div
              className="flex items-center gap-1 px-2 py-0.5 rounded-full"
              style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }}
            >
              <Trophy size={10} style={{ color: "#34d399" }} />
              <span className="font-mono text-xs font-semibold" style={{ color: "#34d399" }}>{stats.solved}</span>
            </div>
          )}
        </div>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {/* Keyboard hints (desktop) */}
          <button
            onClick={() => setShowKeys((v) => !v)}
            className="p-1.5 rounded-lg transition-all hidden sm:flex"
            style={{
              background: showKeys ? "rgba(255,255,255,0.07)" : "transparent",
              color: "rgba(255,255,255,0.3)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
            title="Keyboard shortcuts"
          >
            <Keyboard size={13} />
          </button>

          {/* Code toggle */}
          {!isMobile && (
            <button
              onClick={() => setShowCode((v) => !v)}
              className="p-1.5 rounded-lg transition-all"
              style={{
                background: showCode ? "rgba(20,184,166,0.1)" : "transparent",
                color: showCode ? "#2dd4bf" : "rgba(255,255,255,0.3)",
                border: "1px solid rgba(255,255,255,0.06)",
              }}
              title="Toggle code panel"
            >
              <Code2 size={13} />
            </button>
          )}

          {/* Sidebar / Info toggle */}
          <button
            onClick={() => setShowSidebar((v) => !v)}
            className="p-1.5 rounded-lg transition-all"
            style={{
              background: showSidebar ? "rgba(20,184,166,0.1)" : "transparent",
              color: showSidebar ? "#2dd4bf" : "rgba(255,255,255,0.3)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
            title={isMobile ? "Details" : "Toggle sidebar"}
          >
            {showSidebar ? <PanelRightClose size={13} /> : <PanelRight size={13} />}
          </button>

          {/* Export (desktop) */}
          <button
            onClick={handleExport}
            disabled={exporting}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-40"
            style={{
              background: "rgba(255,255,255,0.04)",
              border: "1px solid rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.5)",
            }}
          >
            <Download size={12} />
            {exporting ? "…" : "Export"}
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

      {/* ── Pattern confirmation strip ─────────────────────────── */}
      <div
        className="px-3 sm:px-4 py-2 flex items-center gap-3 flex-wrap flex-shrink-0"
        style={{ background: "rgba(20,184,166,0.03)", borderBottom: "1px solid rgba(20,184,166,0.1)" }}
      >
        <div className="flex items-center gap-1.5">
          <Layers size={12} style={{ color: "rgba(20,184,166,0.5)" }} />
          <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
            Detected pattern:
          </span>
          <span className="font-mono text-xs font-semibold" style={{ color: "#5eead4" }}>
            {result.pattern}
          </span>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <span
            className="text-xs px-2 py-0.5 rounded font-mono flex items-center gap-1"
            style={{ background: "rgba(16,185,129,0.1)", color: "#34d399", border: "1px solid rgba(16,185,129,0.2)" }}
          >
            <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 9 }}>Time</span>
            {result.complexity.time}
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded font-mono flex items-center gap-1"
            style={{ background: "rgba(56,189,248,0.1)", color: "#38bdf8", border: "1px solid rgba(56,189,248,0.2)" }}
          >
            <span style={{ color: "rgba(255,255,255,0.3)", fontSize: 9 }}>Space</span>
            {result.complexity.space}
          </span>
        </div>
      </div>

      {/* ── Keyboard hints overlay ─────────────────────────────── */}
      <AnimatePresence>
        {showKeys && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-12 right-4 z-50 rounded-xl p-4"
            style={{
              background: "#0d1124",
              border: "1px solid rgba(255,255,255,0.1)",
              boxShadow: "0 16px 40px rgba(0,0,0,0.5)",
              minWidth: 220,
            }}
          >
            <p className="font-mono text-xs uppercase tracking-wider mb-3" style={{ color: "rgba(255,255,255,0.3)" }}>
              Keyboard shortcuts
            </p>
            {[
              ["←", "Previous step"],
              ["→", "Next step"],
              ["Space", "Play / Pause"],
              ["R", "Reset"],
              ["B", "Bookmark step"],
            ].map(([key, label]) => (
              <div key={key} className="flex items-center justify-between gap-6 mb-1.5">
                <kbd
                  className="font-mono text-xs px-2 py-0.5 rounded"
                  style={{ background: "rgba(255,255,255,0.07)", color: "#5eead4", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  {key}
                </kbd>
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>{label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main body ─────────────────────────────────────────── */}
      {isMobile ? (
        /* MOBILE: Tab-driven layout */
        <div className="flex-1 flex flex-col overflow-hidden min-h-0">
          <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-4">
            {mobileTab === "viz" && (
              <>
                {StepCardContent}
                <VariablesPanel variables={state.variables} />
              </>
            )}
            {mobileTab === "code" && (
              <div style={{ height: "calc(100vh - 220px)" }}>
                <CodePanel
                  code={result.code}
                  javaCode={result.javaCode}
                  cppCode={result.cppCode}
                  highlightStart={step.codeLineStart}
                  highlightEnd={step.codeLineEnd}
                />
              </div>
            )}
            {mobileTab === "explain" && (
              <MetadataPanel result={result} />
            )}
          </div>

          <StepTimeline
            currentStep={currentStep}
            totalSteps={totalSteps}
            bookmarks={bookmarks}
            steps={result.dryRun}
            onJump={handleJump}
          />
        </div>
      ) : (
        /* DESKTOP: Side-by-side layout */
        <div className="flex-1 flex overflow-hidden min-h-0">
          <div className="flex-1 flex flex-col overflow-hidden min-w-0">
            <div className="flex-1 overflow-y-auto p-3 sm:p-4 flex flex-col gap-4">
              {StepCardContent}
              <VariablesPanel variables={state.variables} />

              {/* Collapsible code panel */}
              <AnimatePresence initial={false}>
                {showCode && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 300, opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ flexShrink: 0, overflow: "hidden" }}
                  >
                    <div style={{ height: 300 }}>
                      <CodePanel
                        code={result.code}
                        javaCode={result.javaCode}
                        cppCode={result.cppCode}
                        highlightStart={step.codeLineStart}
                        highlightEnd={step.codeLineEnd}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {!showCode && (
                <button
                  onClick={() => setShowCode(true)}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-mono transition-all flex-shrink-0"
                  style={{
                    background: "rgba(255,255,255,0.02)",
                    border: "1px dashed rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.3)",
                  }}
                >
                  <Code2 size={12} />
                  Show code
                </button>
              )}
            </div>

            <StepTimeline
              currentStep={currentStep}
              totalSteps={totalSteps}
              bookmarks={bookmarks}
              steps={result.dryRun}
              onJump={handleJump}
            />
          </div>

          {/* Desktop sidebar */}
          <AnimatePresence>
            {showSidebar && (
              <motion.div
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 280, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="flex-shrink-0 overflow-hidden"
                style={{ borderLeft: "1px solid rgba(255,255,255,0.05)" }}
              >
                <div className="w-[280px] h-full overflow-y-auto p-4">
                  <MetadataPanel result={result} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ── Mobile bottom tab bar ──────────────────────────────── */}
      {isMobile && (
        <div
          className="fixed bottom-0 left-0 right-0 z-30 flex items-stretch"
          style={{
            background: "#0b0f1a",
            borderTop: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "0 -8px 24px rgba(0,0,0,0.4)",
          }}
        >
          {(
            [
              { id: "viz" as MobileTab, icon: <Layers size={17} />, label: "Visualize" },
              { id: "code" as MobileTab, icon: <Code2 size={17} />, label: "Code" },
              { id: "explain" as MobileTab, icon: <Info size={17} />, label: "Explain" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMobileTab(tab.id)}
              className="flex-1 flex flex-col items-center justify-center py-2.5 gap-1 transition-all"
              style={{
                color: mobileTab === tab.id ? "#14b8a6" : "rgba(255,255,255,0.3)",
                background: mobileTab === tab.id ? "rgba(20,184,166,0.06)" : "transparent",
                borderTop: mobileTab === tab.id ? "2px solid #14b8a6" : "2px solid transparent",
              }}
            >
              {tab.icon}
              <span className="font-mono text-xs">{tab.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* ── Mobile sidebar drawer ──────────────────────────────── */}
      {isMobile && (
        <AnimatePresence>
          {showSidebar && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40"
                style={{ background: "rgba(0,0,0,0.5)" }}
                onClick={() => setShowSidebar(false)}
              />
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="fixed top-0 right-0 bottom-0 z-50 w-[85vw] max-w-[320px] overflow-y-auto"
                style={{
                  background: "#0b0f1a",
                  borderLeft: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "-16px 0 40px rgba(0,0,0,0.4)",
                }}
              >
                <div
                  className="flex items-center justify-between px-4 py-3"
                  style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <div className="flex items-center gap-1.5">
                    <Info size={13} style={{ color: "#2dd4bf" }} />
                    <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.4)" }}>
                      Details
                    </span>
                  </div>
                  <button onClick={() => setShowSidebar(false)} style={{ color: "rgba(255,255,255,0.4)" }}>
                    <X size={16} />
                  </button>
                </div>
                <div className="p-4">
                  <MetadataPanel result={result} />
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
