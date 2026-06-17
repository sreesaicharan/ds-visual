import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, AlertCircle, Zap, Code2, GitBranch } from "lucide-react";
import { analyzeProblem } from "@/lib/ai/client";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";

const EXAMPLE_PROBLEM = `Two Sum

Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

Example:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: nums[0] + nums[1] = 2 + 7 = 9`;

interface Props {
  onResult: (result: AnalysisResult) => void;
}

export function AnalyzePage({ onResult }: Props) {
  const [, setLocation] = useLocation();
  const [problemText, setProblemText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (!problemText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeProblem(problemText);
      onResult(result);
      setLocation("/visualize");
    } catch (err) {
      if (err instanceof AnalysisError) {
        setError(err.message);
      } else {
        setError("An unexpected error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleExample() {
    setProblemText(EXAMPLE_PROBLEM);
  }

  return (
    <div className="min-h-screen bg-[#090f1a] flex flex-col">
      <header className="border-b border-slate-800/60 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center gap-3">
          <div className="w-7 h-7 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center">
            <GitBranch size={14} className="text-indigo-400" />
          </div>
          <span className="font-semibold text-slate-200 tracking-tight">DSA Visual Dry-Run</span>
          <span className="text-slate-700 mx-1">·</span>
          <span className="text-sm text-slate-500">Powered by Groq · Llama 3.3 70B</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="w-full max-w-2xl"
        >
          <div className="text-center mb-10">
            <h1 className="text-3xl font-bold text-slate-100 mb-3 tracking-tight">
              Visualize your algorithm
            </h1>
            <p className="text-slate-400 text-base max-w-lg mx-auto">
              Paste a DSA problem. Get back an animated, step-by-step dry-run with code sync.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-8">
            {[
              { icon: <Zap size={14} />, label: "Pattern Detection" },
              { icon: <Code2 size={14} />, label: "Code + Line Sync" },
              { icon: <GitBranch size={14} />, label: "Array & HashMap" },
            ].map(({ icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 bg-slate-800/40 border border-slate-700/40 rounded-lg px-3 py-2.5"
              >
                <span className="text-indigo-400">{icon}</span>
                <span className="text-xs text-slate-400">{label}</span>
              </div>
            ))}
          </div>

          <div className="bg-slate-900/80 border border-slate-700/50 rounded-xl overflow-hidden shadow-xl">
            <div className="px-4 py-3 border-b border-slate-700/40 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">Problem Description</span>
              <button
                onClick={handleExample}
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Load example (Two Sum)
              </button>
            </div>

            <textarea
              value={problemText}
              onChange={(e) => setProblemText(e.target.value)}
              placeholder={`Paste a DSA problem here...\n\nInclude:\n• Problem title\n• Description\n• At least one example with input/output`}
              className="w-full bg-transparent px-4 py-4 text-sm text-slate-300 placeholder-slate-600 resize-none outline-none font-mono leading-relaxed"
              rows={12}
              disabled={loading}
            />

            <div className="px-4 py-3 border-t border-slate-700/40 flex items-center justify-between">
              <span className="text-xs text-slate-600">
                {problemText.length > 0 ? `${problemText.length} characters` : "Tip: arrays and hashmaps only in this MVP"}
              </span>
              <button
                onClick={handleAnalyze}
                disabled={loading || !problemText.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                style={{
                  background: loading || !problemText.trim()
                    ? "#1e293b"
                    : "linear-gradient(135deg, #6366f1, #8b5cf6)",
                  color: "#fff",
                  boxShadow: loading || !problemText.trim() ? "none" : "0 0 20px rgba(99,102,241,0.35)",
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" />
                    <span>Analyzing…</span>
                  </>
                ) : (
                  <>
                    <Zap size={15} />
                    <span>Analyze</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 flex items-start gap-3"
            >
              <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-red-300">{error}</p>
                <button
                  onClick={handleAnalyze}
                  className="mt-2 text-xs text-red-400 hover:text-red-300 underline"
                >
                  Try again
                </button>
              </div>
            </motion.div>
          )}

          <p className="text-center text-xs text-slate-700 mt-6">
            Known limitation: API key is client-side. Do not use production keys.
          </p>
        </motion.div>
      </main>
    </div>
  );
}
