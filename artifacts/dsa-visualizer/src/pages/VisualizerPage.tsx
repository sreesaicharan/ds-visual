import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Download, StickyNote, X, GitBranch } from "lucide-react";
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
import { MetadataPanel } from "@/components/MetadataPanel";

interface Props {
  result: AnalysisResult | null;
}

const PLAY_INTERVAL_MS = 1500;

export function VisualizerPage({ result }: Props) {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [annotations, setAnnotations] = useState<Record<number, string>>({});
  const [showNote, setShowNote] = useState<Record<number, boolean>>({});
  const [exporting, setExporting] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const stepAreaRef = useRef<HTMLDivElement>(null);

  const totalSteps = result?.dryRun.length ?? 0;

  const stopPlay = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPlaying(false);
  }, []);

  const startPlay = useCallback(() => {
    if (!result) return;
    setIsPlaying(true);
    intervalRef.current = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= totalSteps - 1) {
          stopPlay();
          return prev;
        }
        return prev + 1;
      });
    }, PLAY_INTERVAL_MS);
  }, [result, totalSteps, stopPlay]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (isPlaying && currentStep >= totalSteps - 1) stopPlay();
  }, [currentStep, isPlaying, totalSteps, stopPlay]);

  async function handleExport() {
    if (!stepAreaRef.current || exporting) return;
    setExporting(true);
    try {
      const canvas = await html2canvas(stepAreaRef.current, {
        backgroundColor: "#0a0e17",
        scale: 2,
        logging: false,
        useCORS: true,
      });
      const link = document.createElement("a");
      const slug = result?.pattern.replace(/\s+/g, "-").toLowerCase() ?? "step";
      link.download = `dsa-${slug}-step${currentStep + 1}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch {
      /* silent — export is best-effort */
    } finally {
      setExporting(false);
    }
  }

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#0a0e17" }}>
        <div className="text-center">
          <p className="mb-4" style={{ color: "rgba(255,255,255,0.3)" }}>No analysis loaded.</p>
          <button
            onClick={() => setLocation("/")}
            className="text-sm underline"
            style={{ color: "#f97316" }}
          >
            Go back and analyze a problem
          </button>
        </div>
      </div>
    );
  }

  const step = result.dryRun[currentStep];
  const state = step.state;

  function handlePrev() { stopPlay(); setCurrentStep((p) => Math.max(0, p - 1)); }
  function handleNext() { stopPlay(); setCurrentStep((p) => Math.min(totalSteps - 1, p + 1)); }
  function handlePlayPause() {
    if (isPlaying) { stopPlay(); }
    else { if (currentStep >= totalSteps - 1) setCurrentStep(0); startPlay(); }
  }
  function handleReset() { stopPlay(); setCurrentStep(0); }

  function toggleNote(idx: number) {
    setShowNote((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }

  function setNote(idx: number, val: string) {
    setAnnotations((prev) => ({ ...prev, [idx]: val }));
  }

  const hasNote = !!annotations[currentStep];
  const noteOpen = !!showNote[currentStep];

  return (
    <div className="min-h-screen flex flex-col overflow-hidden" style={{ background: "#0a0e17" }}>
      {/* Header */}
      <header
        className="px-5 py-3 flex-shrink-0 flex items-center gap-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}
      >
        <button
          onClick={() => { stopPlay(); setLocation("/"); }}
          className="flex items-center gap-1.5 text-sm transition-colors"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          <ArrowLeft size={14} />
          <span>New problem</span>
        </button>

        <div className="w-px h-4" style={{ background: "rgba(255,255,255,0.08)" }} />

        <div className="flex items-center gap-2">
          <div
            className="w-5 h-5 rounded flex items-center justify-center"
            style={{ background: "rgba(249,115,22,0.2)", border: "1px solid rgba(249,115,22,0.3)" }}
          >
            <GitBranch size={11} style={{ color: "#fb923c" }} />
          </div>
          <span className="text-sm font-semibold" style={{ color: "#fff" }}>{result.pattern}</span>
        </div>

        <div className="ml-auto flex items-center gap-3">
          {/* Export button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-40"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.6)",
            }}
            title="Export current step as PNG"
          >
            <Download size={13} />
            {exporting ? "Exporting…" : "Export"}
          </motion.button>

          <StepControls
            currentStep={currentStep}
            totalSteps={totalSteps}
            isPlaying={isPlaying}
            onPrev={handlePrev}
            onNext={handleNext}
            onPlayPause={handlePlayPause}
            onReset={handleReset}
          />
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Main visualization area */}
        <div className="flex-1 flex flex-col overflow-hidden p-4 gap-4 min-w-0">
          {/* Step card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              ref={stepAreaRef}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="rounded-xl p-4 flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.02)", border: "1px solid rgba(255,255,255,0.07)" }}
            >
              {/* Step header */}
              <div className="flex items-start gap-3 mb-4">
                <div
                  className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                  style={{
                    background: "rgba(249,115,22,0.15)",
                    border: "1px solid rgba(249,115,22,0.3)",
                  }}
                >
                  <span className="text-xs font-bold" style={{ color: "#fb923c" }}>
                    {currentStep + 1}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm leading-relaxed" style={{ color: "rgba(255,255,255,0.75)" }}>
                    {step.description}
                  </p>

                  {/* Annotation toggle */}
                  <div className="mt-2">
                    <button
                      onClick={() => toggleNote(currentStep)}
                      className="flex items-center gap-1.5 text-xs transition-colors"
                      style={{ color: hasNote ? "#fbbf24" : "rgba(255,255,255,0.25)" }}
                    >
                      <StickyNote size={11} />
                      {noteOpen ? "Hide note" : hasNote ? "View note" : "Add note"}
                    </button>

                    <AnimatePresence>
                      {noteOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.15 }}
                          className="mt-2 relative"
                        >
                          <textarea
                            value={annotations[currentStep] ?? ""}
                            onChange={(e) => setNote(currentStep, e.target.value)}
                            placeholder="Your notes for this step…"
                            rows={2}
                            className="w-full text-xs font-mono rounded-lg px-3 py-2 resize-none outline-none"
                            style={{
                              background: "rgba(251,191,36,0.05)",
                              border: "1px solid rgba(251,191,36,0.2)",
                              color: "rgba(255,255,255,0.7)",
                              caretColor: "#fbbf24",
                            }}
                          />
                          {annotations[currentStep] && (
                            <button
                              onClick={() => setNote(currentStep, "")}
                              className="absolute top-2 right-2"
                              style={{ color: "rgba(255,255,255,0.2)" }}
                            >
                              <X size={11} />
                            </button>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Visualizers */}
              <div className="flex flex-wrap gap-6">
                {state.arrays?.map((arr, i) => (
                  <ArrayVisualizer key={`arr-${arr.name}-${i}`} arrayState={arr} />
                ))}
              </div>

              {(state.hashmaps?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.hashmaps.map((hm, i) => (
                    <HashMapVisualizer key={`hm-${hm.name}-${i}`} hashMapState={hm} />
                  ))}
                </div>
              )}

              {(state.linkedLists?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-col gap-4">
                  {state.linkedLists.map((ll, i) => (
                    <LinkedListVisualizer key={`ll-${ll.name}-${i}`} listState={ll} />
                  ))}
                </div>
              )}

              {(state.trees?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.trees.map((t, i) => (
                    <TreeVisualizer key={`tree-${t.name}-${i}`} treeState={t} />
                  ))}
                </div>
              )}

              {(state.graphs?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.graphs.map((g, i) => (
                    <GraphVisualizer key={`graph-${g.name}-${i}`} graphState={g} />
                  ))}
                </div>
              )}

              {(state.matrices?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.matrices.map((m, i) => (
                    <MatrixVisualizer key={`mat-${m.name}-${i}`} matrixState={m} />
                  ))}
                </div>
              )}

              {(state.stacks?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-8">
                  {state.stacks.map((s, i) => (
                    <StackVisualizer key={`stack-${s.name}-${i}`} stackState={s} />
                  ))}
                </div>
              )}

              {(state.queues?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-col gap-4">
                  {state.queues.map((q, i) => (
                    <QueueVisualizer key={`queue-${q.name}-${i}`} queueState={q} />
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          <VariablesPanel variables={state.variables} />

          <div className="flex-1 min-h-0">
            <CodePanel
              code={result.code}
              javaCode={result.javaCode}
              cppCode={result.cppCode}
              highlightStart={step.codeLineStart}
              highlightEnd={step.codeLineEnd}
            />
          </div>
        </div>

        {/* Sidebar */}
        <div
          className="flex-shrink-0 overflow-y-auto p-4"
          style={{ width: "288px", borderLeft: "1px solid rgba(255,255,255,0.05)" }}
        >
          <MetadataPanel result={result} />
        </div>
      </div>
    </div>
  );
}
