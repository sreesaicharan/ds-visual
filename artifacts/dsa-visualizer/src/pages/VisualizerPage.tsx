import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, GitBranch } from "lucide-react";
import type { AnalysisResult } from "@/lib/ai/types";
import { ArrayVisualizer } from "@/components/ArrayVisualizer";
import { HashMapVisualizer } from "@/components/HashMapVisualizer";
import { LinkedListVisualizer } from "@/components/LinkedListVisualizer";
import { TreeVisualizer } from "@/components/TreeVisualizer";
import { GraphVisualizer } from "@/components/GraphVisualizer";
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
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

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
    if (isPlaying && currentStep >= totalSteps - 1) {
      stopPlay();
    }
  }, [currentStep, isPlaying, totalSteps, stopPlay]);

  if (!result) {
    return (
      <div className="min-h-screen bg-[#090f1a] flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-400 mb-4">No analysis loaded.</p>
          <button
            onClick={() => setLocation("/")}
            className="text-indigo-400 hover:text-indigo-300 text-sm underline"
          >
            Go back and analyze a problem
          </button>
        </div>
      </div>
    );
  }

  const step = result.dryRun[currentStep];
  const state = step.state;

  function handlePrev() {
    stopPlay();
    setCurrentStep((p) => Math.max(0, p - 1));
  }

  function handleNext() {
    stopPlay();
    setCurrentStep((p) => Math.min(totalSteps - 1, p + 1));
  }

  function handlePlayPause() {
    if (isPlaying) {
      stopPlay();
    } else {
      if (currentStep >= totalSteps - 1) {
        setCurrentStep(0);
      }
      startPlay();
    }
  }

  function handleReset() {
    stopPlay();
    setCurrentStep(0);
  }

  return (
    <div className="min-h-screen bg-[#090f1a] flex flex-col overflow-hidden">
      <header className="border-b border-slate-800/60 px-5 py-3 flex-shrink-0 flex items-center gap-4">
        <button
          onClick={() => { stopPlay(); setLocation("/"); }}
          className="flex items-center gap-1.5 text-slate-500 hover:text-slate-300 text-sm transition-colors"
        >
          <ArrowLeft size={14} />
          <span>New problem</span>
        </button>

        <div className="w-px h-4 bg-slate-800" />

        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <GitBranch size={11} className="text-indigo-400" />
          </div>
          <span className="text-sm font-semibold text-slate-200">{result.pattern}</span>
        </div>

        <div className="ml-auto">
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
        <div className="flex-1 flex flex-col overflow-hidden p-4 gap-4 min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
              className="bg-slate-900/70 border border-slate-700/40 rounded-xl p-4 flex-shrink-0"
            >
              <div className="flex items-start gap-3 mb-4">
                <div className="w-6 h-6 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-xs font-bold text-indigo-400">{currentStep + 1}</span>
                </div>
                <p className="text-sm text-slate-300 leading-relaxed">{step.description}</p>
              </div>

              <div className="flex flex-wrap gap-6">
                {state.arrays.map((arr, i) => (
                  <ArrayVisualizer key={`${arr.name}-${i}`} arrayState={arr} />
                ))}
              </div>

              {state.hashmaps.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.hashmaps.map((hm, i) => (
                    <HashMapVisualizer key={`${hm.name}-${i}`} hashMapState={hm} />
                  ))}
                </div>
              )}

              {(state.linkedLists?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-col gap-4">
                  {state.linkedLists.map((ll, i) => (
                    <LinkedListVisualizer key={`${ll.name}-${i}`} listState={ll} />
                  ))}
                </div>
              )}

              {(state.trees?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.trees.map((t, i) => (
                    <TreeVisualizer key={`${t.name}-${i}`} treeState={t} />
                  ))}
                </div>
              )}

              {(state.graphs?.length ?? 0) > 0 && (
                <div className="mt-4 flex flex-wrap gap-6">
                  {state.graphs.map((g, i) => (
                    <GraphVisualizer key={`${g.name}-${i}`} graphState={g} />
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
              highlightStart={step.codeLineStart}
              highlightEnd={step.codeLineEnd}
            />
          </div>
        </div>

        <div
          className="flex-shrink-0 border-l border-slate-800/60 overflow-y-auto p-4"
          style={{ width: "280px" }}
        >
          <MetadataPanel result={result} />
        </div>
      </div>
    </div>
  );
}
