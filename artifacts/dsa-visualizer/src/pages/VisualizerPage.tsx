import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, Download, StickyNote, X, Star, Keyboard,
  PanelRight, PanelRightClose,
} from "lucide-react";
import html2canvas from "html2canvas";
import type { AnalysisResult } from "@/lib/ai/types";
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

interface Props {
  result: AnalysisResult | null;
}

export function VisualizerPage({ result }: Props) {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1500);
  const [annotations, setAnnotations] = useState<Record<number, string>>({});
  const [showNote, setShowNote] = useState<Record<number, boolean>>({});
  const [bookmarks, setBookmarks] = useState<Set<number>>(new Set());
  const [showSidebar, setShowSidebar] = useState(true);
  const [showKeys, setShowKeys] = useState(false);
  const [exporting, setExporting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepAreaRef = useRef<HTMLDivElement>(null);
  const totalSteps = result?.dryRun.length ?? 0;

  /* ── Play / stop ───────────────────────────── */
  const stopPlay = useCallback(() => {
    if (intervalRef.current !== null) { clearInterval(intervalRef.current); intervalRef.current = null; }
    setIsPlaying(false);
  }, []);

  const startPlay = useCallback(() => {
    if (!result) return;
    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setCurrentStep((p) => {
        if (p >= totalSteps - 1) { stopPlay(); return p; }
        return p + 1;
      });
    }, speedMs);
  }, [result, totalSteps, speedMs, stopPlay]);

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);
  useEffect(() => { if (isPlaying && currentStep >= totalSteps - 1) stopPlay(); }, [currentStep, isPlaying, totalSteps, stopPlay]);

  /* ── If speed changes mid-play, restart interval ── */
  useEffect(() => {
    if (isPlaying) { stopPlay(); startPlay(); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [speedMs]);

  /* ── Navigation helpers ────────────────────── */
  const handlePrev = useCallback(() => { stopPlay(); setCurrentStep((p) => Math.max(0, p - 1)); }, [stopPlay]);
  const handleNext = useCallback(() => { stopPlay(); setCurrentStep((p) => Math.min(totalSteps - 1, p + 1)); }, [stopPlay, totalSteps]);
  const handlePlayPause = useCallback(() => {
    if (isPlaying) { stopPlay(); }
    else { if (currentStep >= totalSteps - 1) setCurrentStep(0); startPlay(); }
  }, [isPlaying, currentStep, totalSteps, stopPlay, startPlay]);
  const handleReset = useCallback(() => { stopPlay(); setCurrentStep(0); }, [stopPlay]);
  const handleJump = useCallback((i: number) => { stopPlay(); setCurrentStep(i); }, [stopPlay]);

  /* ── Bookmark toggle ───────────────────────── */
  const toggleBookmark = useCallback((i: number) => {
    setBookmarks((prev) => {
      const next = new Set(prev);
      next.has(i) ? next.delete(i) : next.add(i);
      return next;
    });
  }, []);

  /* ── Keyboard shortcuts ────────────────────── */
  const handlersRef = useRef({ handlePrev, handleNext, handlePlayPause, handleReset, toggleBookmark, currentStep });
  useEffect(() => { handlersRef.current = { handlePrev, handleNext, handlePlayPause, handleReset, toggleBookmark, currentStep }; });

  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "TEXTAREA" || tag === "INPUT") return;
      const { handlePrev, handleNext, handlePlayPause, handleReset, toggleBookmark, currentStep } = handlersRef.current;
      if (e.key === "ArrowLeft") { e.preventDefault(); handlePrev(); }
      if (e.key === "ArrowRight") { e.preventDefault(); handleNext(); }
      if (e.key === " ") { e.preventDefault(); handlePlayPause(); }
      if (e.key === "r") handleReset();
      if (e.key === "b") toggleBookmark(currentStep);
    };
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);

  /* ── Export ────────────────────────────────── */
  async function handleExport() {
    if (!stepAreaRef.current || exporting) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(stepAreaRef.current, {
        backgroundColor: "#060a14", scale: 2, logging: false, useCORS: true,
      });
      const link = document.createElement("a");
      link.download = `trace-${result?.pattern.replace(/\s+/g, "-").toLowerCase()}-step${currentStep + 1}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch { /* best-effort */ } finally { setExporting(false); }
  }

  /* ── Empty state ───────────────────────────── */
  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#060a14" }}>
        <div className="text-center">
          <p className="mb-3 text-sm" style={{ color: "rgba(255,255,255,0.3)" }}>No analysis loaded.</p>
          <button onClick={() => setLocation("/")} className="text-sm underline" style={{ color: "#818cf8" }}>
            Analyze a problem →
          </button>
        </div>
      </div>
    );
  }

  const step = result.dryRun[currentStep];
  const state = step.state;
  const isBookmarked = bookmarks.has(currentStep);
  const noteOpen = !!showNote[currentStep];
  const hasNote = !!annotations[currentStep]?.trim();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#060a14" }}>
      {/* ── Header ─────────────────────────────── */}
      <header
        className="px-4 py-2.5 flex-shrink-0 flex items-center gap-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.055)" }}
      >
        <button
          onClick={() => { stopPlay(); setLocation("/"); }}
          className="flex items-center gap-1.5 text-sm transition-colors group"
          style={{ color: "rgba(255,255,255,0.3)" }}
        >
          <ArrowLeft size={13} className="group-hover:-translate-x-0.5 transition-transform" />
          <span className="font-mono text-xs">back</span>
        </button>

        <div className="w-px h-4" style={{ background: "rgba(255,255,255,0.07)" }} />

        {/* Pattern badge */}
        <div
          className="flex items-center gap-2 px-2.5 py-1 rounded-lg"
          style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.18)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full" style={{ background: "#6366f1", boxShadow: "0 0 6px #6366f1" }} />
          <span className="text-sm font-semibold" style={{ color: "#a5b4fc" }}>{result.pattern}</span>
        </div>

        {/* Bookmarks counter */}
        {bookmarks.size > 0 && (
          <div
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg"
            style={{ background: "rgba(251,191,36,0.08)", border: "1px solid rgba(251,191,36,0.15)" }}
          >
            <Star size={11} fill="#fbbf24" style={{ color: "#fbbf24" }} />
            <span className="font-mono text-xs" style={{ color: "#fbbf24" }}>
              {bookmarks.size}
            </span>
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          {/* Keyboard hints button */}
          <button
            onClick={() => setShowKeys((v) => !v)}
            className="p-1.5 rounded-lg transition-all"
            style={{
              background: showKeys ? "rgba(255,255,255,0.07)" : "transparent",
              color: "rgba(255,255,255,0.3)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
            title="Keyboard shortcuts"
          >
            <Keyboard size={13} />
          </button>

          {/* Sidebar toggle */}
          <button
            onClick={() => setShowSidebar((v) => !v)}
            className="p-1.5 rounded-lg transition-all"
            style={{
              background: showSidebar ? "rgba(99,102,241,0.1)" : "transparent",
              color: showSidebar ? "#818cf8" : "rgba(255,255,255,0.3)",
              border: "1px solid rgba(255,255,255,0.06)",
            }}
            title="Toggle sidebar"
          >
            {showSidebar ? <PanelRightClose size={13} /> : <PanelRight size={13} />}
          </button>

          {/* Export */}
          <button
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-40"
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

      {/* ── Keyboard hints overlay ──────────────── */}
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
                  style={{ background: "rgba(255,255,255,0.07)", color: "#a5b4fc", border: "1px solid rgba(255,255,255,0.1)" }}
                >
                  {key}
                </kbd>
                <span className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>{label}</span>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Main body ──────────────────────────── */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left: visualizations */}
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {/* Step card */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                ref={stepAreaRef}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
                transition={{ duration: 0.15 }}
                className="relative rounded-2xl p-4 overflow-hidden"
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
                    style={{ background: "rgba(99,102,241,0.12)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.18)" }}
                  >
                    {String(currentStep + 1).padStart(2, "0")}
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.78)" }}>
                      {step.description}
                    </p>

                    {/* Actions row */}
                    <div className="flex items-center gap-3 mt-2">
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
                        style={{ color: hasNote ? "#a78bfa" : "rgba(255,255,255,0.25)" }}
                      >
                        <StickyNote size={11} />
                        {noteOpen ? "Hide note" : hasNote ? "Note ✎" : "Add note"}
                      </button>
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
                            onChange={(e) =>
                              setAnnotations((p) => ({ ...p, [currentStep]: e.target.value }))
                            }
                            placeholder="Your notes for this step…"
                            rows={2}
                            className="w-full font-mono text-xs rounded-xl px-3 py-2 resize-none outline-none"
                            style={{
                              background: "rgba(167,139,250,0.05)",
                              border: "1px solid rgba(167,139,250,0.2)",
                              color: "rgba(255,255,255,0.65)",
                              caretColor: "#a78bfa",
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
                <div className="relative z-10 mt-4 space-y-4">
                  {(state.arrays?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-6">
                      {state.arrays.map((arr, i) => (
                        <ArrayVisualizer key={`arr-${arr.name}-${i}`} arrayState={arr} />
                      ))}
                    </div>
                  )}

                  {(state.hashmaps?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-6">
                      {state.hashmaps.map((hm, i) => (
                        <HashMapVisualizer key={`hm-${hm.name}-${i}`} hashMapState={hm} />
                      ))}
                    </div>
                  )}

                  {(state.linkedLists?.length ?? 0) > 0 && (
                    <div className="flex flex-col gap-4">
                      {state.linkedLists.map((ll, i) => (
                        <LinkedListVisualizer key={`ll-${ll.name}-${i}`} listState={ll} />
                      ))}
                    </div>
                  )}

                  {(state.trees?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-6">
                      {state.trees.map((t, i) => (
                        <TreeVisualizer key={`tree-${t.name}-${i}`} treeState={t} />
                      ))}
                    </div>
                  )}

                  {(state.graphs?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-6">
                      {state.graphs.map((g, i) => (
                        <GraphVisualizer key={`graph-${g.name}-${i}`} graphState={g} />
                      ))}
                    </div>
                  )}

                  {(state.matrices?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-6">
                      {state.matrices.map((m, i) => (
                        <MatrixVisualizer key={`mat-${m.name}-${i}`} matrixState={m} />
                      ))}
                    </div>
                  )}

                  {(state.stacks?.length ?? 0) > 0 && (
                    <div className="flex flex-wrap gap-8">
                      {state.stacks.map((s, i) => (
                        <StackVisualizer key={`stack-${s.name}-${i}`} stackState={s} />
                      ))}
                    </div>
                  )}

                  {(state.queues?.length ?? 0) > 0 && (
                    <div className="flex flex-col gap-4">
                      {state.queues.map((q, i) => (
                        <QueueVisualizer key={`queue-${q.name}-${i}`} queueState={q} />
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Variables */}
            <VariablesPanel variables={state.variables} />

            {/* Code panel */}
            <div style={{ height: 300, flexShrink: 0 }}>
              <CodePanel
                code={result.code}
                javaCode={result.javaCode}
                cppCode={result.cppCode}
                highlightStart={step.codeLineStart}
                highlightEnd={step.codeLineEnd}
              />
            </div>
          </div>

          {/* ── Timeline ─────────────────────── */}
          <StepTimeline
            currentStep={currentStep}
            totalSteps={totalSteps}
            bookmarks={bookmarks}
            steps={result.dryRun}
            onJump={handleJump}
          />
        </div>

        {/* Right: metadata sidebar */}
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
    </div>
  );
}
