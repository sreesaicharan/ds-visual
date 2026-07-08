import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2, AlertCircle, ArrowRight, Trash2, ChevronDown,
  Clock, Cpu, TerminalSquare
} from "lucide-react";
import { analyzeProblem } from "@/lib/ai/client";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";
import type { HistoryEntry } from "@/hooks/useHistory";

const EXAMPLES: Record<string, { tag: string; color: string; text: string }> = {
  "Two Sum": {
    tag: "Array",
    color: "#f97316",
    text: `Two Sum\n\nGiven an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]`,
  },
  "Group Anagrams": {
    tag: "HashMap",
    color: "#06b6d4",
    text: `Group Anagrams\n\nGiven an array of strings strs, group the anagrams together.\n\nExample:\nInput: strs = ["eat","tea","tan","ate","nat","bat"]\nOutput: [["bat"],["nat","tan"],["ate","eat","tea"]]`,
  },
  "Reverse Linked List": {
    tag: "Linked List",
    color: "#06b6d4",
    text: `Reverse Linked List\n\nGiven the head of a singly linked list, reverse the list and return the reversed list.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: [5,4,3,2,1]`,
  },
  "Inorder Traversal": {
    tag: "Tree",
    color: "#10b981",
    text: `Binary Tree Inorder Traversal\n\nGiven the root of a binary tree, return the inorder traversal of its nodes' values.\n\nExample:\nInput: root = [1,null,2,3]\nOutput: [1,3,2]`,
  },
  "Number of Islands": {
    tag: "Graph",
    color: "#f59e0b",
    text: `Number of Islands\n\nGiven an m x n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands.\n\nExample:\nInput: grid = [["1","1","0"],["1","1","0"],["0","0","1"]]\nOutput: 2`,
  },
  "Valid Parentheses": {
    tag: "Stack",
    color: "#38bdf8",
    text: `Valid Parentheses\n\nGiven a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nExample:\nInput: s = "()[]{}" \nOutput: true\nInput: s = "(]"\nOutput: false`,
  },
  "Flood Fill": {
    tag: "Matrix",
    color: "#e879f9",
    text: `Flood Fill\n\nAn image is represented by an m x n integer grid image where image[i][j] represents the pixel value of the image.\n\nYou are given row sr, column sc, and color. Perform a flood fill starting from (sr, sc).\n\nExample:\nInput: image = [[1,1,1],[1,1,0],[1,0,1]], sr = 1, sc = 1, color = 2\nOutput: [[2,2,2],[2,2,0],[2,0,1]]`,
  },
};

function timeAgo(ts: number): string {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000);
  const h = Math.floor(d / 3600000);
  const dy = Math.floor(d / 86400000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m`;
  if (h < 24) return `${h}h`;
  return `${dy}d`;
}

interface Props {
  onResult: (result: AnalysisResult) => void;
  history: HistoryEntry[];
  addToHistory: (result: AnalysisResult, problemText: string) => void;
  removeFromHistory: (id: string) => void;
}

export function AnalyzePage({ onResult, history, addToHistory, removeFromHistory }: Props) {
  const [, setLocation] = useLocation();
  const [problemText, setProblemText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  async function handleAnalyze() {
    if (!problemText.trim() || loading) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeProblem(problemText);
      addToHistory(result, problemText);
      onResult(result);
      setLocation("/visualize");
    } catch (err) {
      setError(err instanceof AnalysisError ? err.message : "Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  function loadExample(name: string) {
    setProblemText(EXAMPLES[name].text);
    setActiveExample(name);
    setTimeout(() => textareaRef.current?.focus(), 80);
  }

  return (
    <div
      className="min-h-screen flex flex-col dot-grid grain"
      style={{ background: "#060a14" }}
    >
      {/* ── Header ───────────────────────────────── */}
      <header
        className="px-4 sm:px-6 py-3 flex items-center justify-between flex-shrink-0 gap-2"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className="w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0"
            style={{
              background: "linear-gradient(135deg,#14b8a6,#06b6d4)",
              boxShadow: "0 0 12px rgba(20,184,166,0.4)",
            }}
          >
            <TerminalSquare size={13} color="#fff" />
          </div>
          <span
            className="font-mono text-sm font-bold tracking-tight truncate"
            style={{ color: "rgba(255,255,255,0.9)" }}
          >
            DSA<span style={{ color: "#14b8a6" }}>.</span>TRACE
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <Cpu size={11} style={{ color: "#14b8a6" }} />
            <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Groq · Llama-3.3-70B
            </span>
          </div>
          {history.length > 0 && (
            <span
              className="font-mono text-xs px-2 py-0.5 rounded-full whitespace-nowrap"
              style={{ background: "rgba(20,184,166,0.1)", color: "#2dd4bf", border: "1px solid rgba(20,184,166,0.15)" }}
            >
              {history.length} solved
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-6 sm:py-10 gap-6 sm:gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl flex flex-col gap-6"
        >
          {/* ── Hero ───────────────────────────── */}
          <div>
            <p
              className="font-mono text-xs uppercase tracking-widest mb-2"
              style={{ color: "rgba(20,184,166,0.7)" }}
            >
              ◈ Algorithm Visualizer
            </p>
            <h1
              className="text-3xl sm:text-4xl font-bold leading-tight sm:leading-none tracking-tight mb-3"
              style={{ color: "#fff" }}
            >
              Paste a problem.
              <br />
              <span
                style={{
                  background: "linear-gradient(90deg, #2dd4bf 0%, #5eead4 100%)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                }}
              >
                Watch it execute.
              </span>
            </h1>
            <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
              AI builds a step-by-step dry-run with live data structure animation, code line sync, and variable tracking.
            </p>
          </div>

          {/* ── Example pills ──────────────────── */}
          <div>
            <p
              className="font-mono text-xs uppercase tracking-widest mb-2.5"
              style={{ color: "rgba(255,255,255,0.2)" }}
            >
              Load example →
            </p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(EXAMPLES).map(([name, ex]) => (
                <motion.button
                  key={name}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => loadExample(name)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all"
                  style={{
                    background:
                      activeExample === name ? `${ex.color}18` : "rgba(255,255,255,0.04)",
                    border: `1px solid ${activeExample === name ? `${ex.color}60` : "rgba(255,255,255,0.08)"}`,
                    color: activeExample === name ? ex.color : "rgba(255,255,255,0.5)",
                    boxShadow: activeExample === name ? `0 0 14px ${ex.color}20` : "none",
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: ex.color }}
                  />
                  {name}
                  <span
                    className="font-mono"
                    style={{ fontSize: 9, color: "rgba(255,255,255,0.3)", marginLeft: 1 }}
                  >
                    [{ex.tag}]
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* ── Terminal Input ─────────────────── */}
          <div
            className="rounded-2xl overflow-hidden glow-focus"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
            {/* Terminal title bar */}
            <div
              className="px-4 py-2.5 flex items-center gap-3"
              style={{
                background: "rgba(255,255,255,0.025)",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              <div className="flex gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#ff5f57" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#febc2e" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "#28c840" }} />
              </div>
              <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
                $ paste-problem
                {problemText.trim() && (
                  <span style={{ color: "#14b8a6" }}> ✓</span>
                )}
              </span>
              {problemText.length > 0 && (
                <span
                  className="ml-auto font-mono text-xs"
                  style={{ color: "rgba(255,255,255,0.15)" }}
                >
                  {problemText.length}ch
                </span>
              )}
            </div>

            {/* Textarea */}
            <div style={{ background: "rgba(4,6,20,0.6)" }}>
              <div className="flex">
                <div
                  className="flex-shrink-0 flex items-start pt-4 pl-4 pr-2"
                  style={{ color: "rgba(20,184,166,0.5)" }}
                >
                  <span className="font-mono text-sm">›</span>
                </div>
                <textarea
                  ref={textareaRef}
                  value={problemText}
                  onChange={(e) => { setProblemText(e.target.value); setActiveExample(null); }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAnalyze();
                  }}
                  placeholder={"Paste your problem here…\n\nInclude:\n  • Problem title & description\n  • Example input/output\n\nTip: Ctrl+Enter to analyze"}
                  className="flex-1 bg-transparent py-4 pr-4 text-sm resize-none outline-none font-mono leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.78)", caretColor: "#2dd4bf" }}
                  rows={10}
                  disabled={loading}
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Footer bar */}
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{
                background: "rgba(255,255,255,0.015)",
                borderTop: "1px solid rgba(255,255,255,0.05)",
              }}
            >
              <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.18)" }}>
                ⌘↵ to analyze
              </span>

              <div className="flex items-center gap-2">
                {problemText.trim() && !loading && (
                  <button
                    onClick={() => { setProblemText(""); setActiveExample(null); }}
                    className="text-xs transition-colors"
                    style={{ color: "rgba(255,255,255,0.2)" }}
                  >
                    clear
                  </button>
                )}
                <motion.button
                  whileHover={!loading && problemText.trim() ? { scale: 1.03 } : {}}
                  whileTap={!loading && problemText.trim() ? { scale: 0.97 } : {}}
                  onClick={handleAnalyze}
                  disabled={loading || !problemText.trim()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  style={{
                    background:
                      loading || !problemText.trim()
                        ? "rgba(255,255,255,0.06)"
                        : "linear-gradient(135deg, #14b8a6, #06b6d4)",
                    color: "#fff",
                    boxShadow:
                      loading || !problemText.trim()
                        ? "none"
                        : "0 0 24px rgba(20,184,166,0.35)",
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Analyzing…</span>
                    </>
                  ) : (
                    <>
                      <span>Analyze</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>

          {/* ── Error ──────────────────────────── */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-xl px-4 py-3 flex items-start gap-3"
                style={{ background: "rgba(239,68,68,0.07)", border: "1px solid rgba(239,68,68,0.2)" }}
              >
                <AlertCircle size={14} className="text-red-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm text-red-300 leading-relaxed">{error}</p>
                  <button
                    onClick={handleAnalyze}
                    className="mt-1.5 text-xs text-red-400 underline"
                  >
                    Try again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── History ────────────────────────── */}
          {history.length > 0 && (
            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.06)" }}
            >
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="w-full px-4 py-3 flex items-center gap-3 text-left transition-colors"
                style={{ background: "rgba(255,255,255,0.02)" }}
              >
                <Clock size={12} style={{ color: "rgba(255,255,255,0.3)" }} />
                <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)" }}>
                  Recent Sessions
                </span>
                <span
                  className="font-mono text-xs px-1.5 py-0.5 rounded"
                  style={{ background: "rgba(20,184,166,0.12)", color: "#2dd4bf" }}
                >
                  {history.length}
                </span>
                <ChevronDown
                  size={13}
                  style={{
                    marginLeft: "auto",
                    color: "rgba(255,255,255,0.2)",
                    transform: showHistory ? "rotate(180deg)" : "none",
                    transition: "transform 0.2s",
                  }}
                />
              </button>

              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: "auto" }}
                    exit={{ height: 0 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      className="px-3 pb-3 pt-2 flex flex-col gap-1.5"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                    >
                      {history.map((entry) => (
                        <div
                          key={entry.id}
                          className="group flex items-center gap-3 rounded-xl px-3 py-2.5 cursor-pointer transition-all"
                          style={{
                            background: "rgba(255,255,255,0.025)",
                            border: "1px solid rgba(255,255,255,0.05)",
                          }}
                          onClick={() => { onResult(entry.result); setLocation("/visualize"); }}
                        >
                          <div className="flex-1 min-w-0">
                            <p
                              className="text-sm font-medium truncate"
                              style={{ color: "rgba(255,255,255,0.75)" }}
                            >
                              {entry.problemTitle}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span
                                className="font-mono text-xs px-1.5 py-0.5 rounded"
                                style={{
                                  background: "rgba(20,184,166,0.1)",
                                  color: "#2dd4bf",
                                  fontSize: 10,
                                }}
                              >
                                {entry.pattern}
                              </span>
                              <span
                                className="font-mono text-xs"
                                style={{ color: "rgba(255,255,255,0.18)", fontSize: 10 }}
                              >
                                {timeAgo(entry.timestamp)}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); removeFromHistory(entry.id); }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: "rgba(255,255,255,0.2)" }}
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </motion.div>
      </main>
    </div>
  );
}
