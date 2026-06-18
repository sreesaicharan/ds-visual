import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, AlertCircle, ArrowRight, Layers, Hash, Link, GitBranch, Share2, Clock, Trash2, ChevronDown } from "lucide-react";
import { analyzeProblem } from "@/lib/ai/client";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";
import type { HistoryEntry } from "@/hooks/useHistory";

const EXAMPLES = {
  array: `Two Sum

Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.

Example:
Input: nums = [2,7,11,15], target = 9
Output: [0,1]
Explanation: nums[0] + nums[1] = 2 + 7 = 9`,

  hashmap: `Group Anagrams

Given an array of strings strs, group the anagrams together. Return the result in any order.

Example:
Input: strs = ["eat","tea","tan","ate","nat","bat"]
Output: [["bat"],["nat","tan"],["ate","eat","tea"]]`,

  linkedlist: `Reverse Linked List

Given the head of a singly linked list, reverse the list and return the reversed list.

Example:
Input: head = [1,2,3,4,5]
Output: [5,4,3,2,1]`,

  tree: `Binary Tree Inorder Traversal

Given the root of a binary tree, return the inorder traversal of its nodes' values.

Example:
Input: root = [1,null,2,3]
Output: [1,3,2]`,

  graph: `Number of Islands

Given an m x n 2D binary grid which represents a map of '1's (land) and '0's (water), return the number of islands.

Example:
Input: grid = [
  ["1","1","0","0","0"],
  ["1","1","0","0","0"],
  ["0","0","1","0","0"],
  ["0","0","0","1","1"]
]
Output: 3`,
};

const DS_CARDS = [
  {
    key: "array" as const,
    icon: <Layers size={16} />,
    label: "Arrays",
    desc: "Sliding window, two pointers, prefix sums",
    examples: ["Two Sum", "Max Subarray", "Best Time to Buy"],
    accent: "#f97316",
    bg: "rgba(249,115,22,0.08)",
    border: "rgba(249,115,22,0.25)",
  },
  {
    key: "hashmap" as const,
    icon: <Hash size={16} />,
    label: "Hash Maps",
    desc: "Frequency counts, lookups, grouping",
    examples: ["Group Anagrams", "Contains Duplicate", "LRU Cache"],
    accent: "#06b6d4",
    bg: "rgba(6,182,212,0.08)",
    border: "rgba(6,182,212,0.25)",
  },
  {
    key: "linkedlist" as const,
    icon: <Link size={16} />,
    label: "Linked Lists",
    desc: "Fast & slow, reversal, cycle detection",
    examples: ["Reverse List", "Detect Cycle", "Merge Two Lists"],
    accent: "#a855f7",
    bg: "rgba(168,85,247,0.08)",
    border: "rgba(168,85,247,0.25)",
  },
  {
    key: "tree" as const,
    icon: <GitBranch size={16} />,
    label: "Trees",
    desc: "DFS, BFS, BST, traversals, recursion",
    examples: ["Inorder Traversal", "Max Depth", "Validate BST"],
    accent: "#10b981",
    bg: "rgba(16,185,129,0.08)",
    border: "rgba(16,185,129,0.25)",
  },
  {
    key: "graph" as const,
    icon: <Share2 size={16} />,
    label: "Graphs",
    desc: "BFS, DFS, shortest path, connectivity",
    examples: ["Number of Islands", "Course Schedule", "Dijkstra"],
    accent: "#f59e0b",
    bg: "rgba(245,158,11,0.08)",
    border: "rgba(245,158,11,0.25)",
  },
];

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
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
  const [activeCard, setActiveCard] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  async function handleAnalyze() {
    if (!problemText.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeProblem(problemText);
      addToHistory(result, problemText);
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

  function loadExample(key: keyof typeof EXAMPLES) {
    setProblemText(EXAMPLES[key]);
    setActiveCard(key);
    setTimeout(() => {
      document.getElementById("problem-input")?.focus();
    }, 100);
  }

  function restoreHistory(entry: HistoryEntry) {
    onResult(entry.result);
    setLocation("/visualize");
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#0a0e17" }}>
      {/* Header */}
      <header className="px-6 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
        <div className="max-w-5xl mx-auto flex items-center gap-3">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold"
            style={{ background: "linear-gradient(135deg,#f97316,#a855f7)", color: "#fff" }}
          >
            D
          </div>
          <span className="font-semibold text-white tracking-tight text-sm">DSA Visual Dry-Run</span>
          <span style={{ color: "rgba(255,255,255,0.1)" }} className="mx-1">·</span>
          <span className="text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>Groq · Llama 3.3 70B</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
          className="w-full max-w-3xl"
        >
          {/* Hero */}
          <div className="text-center mb-10">
            <div
              className="inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium mb-5"
              style={{ background: "rgba(249,115,22,0.12)", color: "#fb923c", border: "1px solid rgba(249,115,22,0.2)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" />
              Step-by-step algorithm visualizer
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-4 leading-tight" style={{ color: "#fff" }}>
              Paste any DSA problem.<br />
              <span style={{ background: "linear-gradient(90deg,#f97316,#a855f7)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                Watch it run.
              </span>
            </h1>
            <p className="text-base max-w-md mx-auto" style={{ color: "rgba(255,255,255,0.4)" }}>
              AI generates a dry-run with animated visualizers, code sync, and variable tracking — step by step.
            </p>
          </div>

          {/* DS Cards */}
          <div className="grid grid-cols-5 gap-2 mb-8">
            {DS_CARDS.map((card) => (
              <motion.button
                key={card.key}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => loadExample(card.key)}
                className="text-left rounded-xl p-3 transition-all"
                style={{
                  background: activeCard === card.key ? card.bg : "rgba(255,255,255,0.03)",
                  border: `1px solid ${activeCard === card.key ? card.border : "rgba(255,255,255,0.07)"}`,
                }}
              >
                <div className="flex items-center gap-1.5 mb-1.5">
                  <span style={{ color: card.accent }}>{card.icon}</span>
                  <span className="text-xs font-semibold" style={{ color: "#fff" }}>{card.label}</span>
                </div>
                <p className="text-xs mb-2" style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, lineHeight: "1.4" }}>{card.desc}</p>
                <div className="flex flex-col gap-1">
                  {card.examples.map((ex) => (
                    <span
                      key={ex}
                      className="text-xs px-1.5 py-0.5 rounded w-fit"
                      style={{ background: card.bg, color: card.accent, border: `1px solid ${card.border}`, fontSize: 9, lineHeight: "14px" }}
                    >
                      {ex}
                    </span>
                  ))}
                </div>
                <p className="text-xs mt-2" style={{ color: card.accent, opacity: 0.6, fontSize: 9 }}>
                  Click to load →
                </p>
              </motion.button>
            ))}
          </div>

          {/* Input Box */}
          <div
            className="rounded-2xl overflow-hidden mb-4"
            style={{ border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.02)" }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between"
              style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
            >
              <span className="text-xs font-medium" style={{ color: "rgba(255,255,255,0.3)" }}>
                Problem Description
              </span>
              <span className="text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
                {problemText.length > 0 ? `${problemText.length} chars` : "paste from LeetCode, HackerRank, etc."}
              </span>
            </div>

            <textarea
              id="problem-input"
              value={problemText}
              onChange={(e) => { setProblemText(e.target.value); setActiveCard(null); }}
              placeholder={"Paste your problem here...\n\nInclude:\n  • Problem title\n  • Description\n  • Example with input/output"}
              className="w-full bg-transparent px-4 py-4 text-sm resize-none outline-none font-mono leading-relaxed"
              style={{ color: "rgba(255,255,255,0.75)", caretColor: "#f97316" }}
              rows={11}
              disabled={loading}
            />

            <div
              className="px-4 py-3 flex items-center justify-end gap-3"
              style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
            >
              {problemText.trim() && !loading && (
                <button
                  onClick={() => { setProblemText(""); setActiveCard(null); }}
                  className="text-xs transition-colors"
                  style={{ color: "rgba(255,255,255,0.25)" }}
                >
                  Clear
                </button>
              )}
              <motion.button
                whileHover={!loading && problemText.trim() ? { scale: 1.03 } : {}}
                whileTap={!loading && problemText.trim() ? { scale: 0.97 } : {}}
                onClick={handleAnalyze}
                disabled={loading || !problemText.trim()}
                className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                style={{
                  background: loading || !problemText.trim()
                    ? "rgba(255,255,255,0.05)"
                    : "linear-gradient(135deg,#f97316,#a855f7)",
                  color: "#fff",
                  boxShadow: loading || !problemText.trim() ? "none" : "0 0 24px rgba(249,115,22,0.3)",
                }}
              >
                {loading ? (
                  <><Loader2 size={14} className="animate-spin" /><span>Analyzing…</span></>
                ) : (
                  <><span>Analyze</span><ArrowRight size={14} /></>
                )}
              </motion.button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-4 rounded-xl px-4 py-3 flex items-start gap-3"
              style={{ background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.2)" }}
            >
              <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <p className="text-sm text-red-300">{error}</p>
                <button onClick={handleAnalyze} className="mt-2 text-xs text-red-400 hover:text-red-300 underline">
                  Try again
                </button>
              </div>
            </motion.div>
          )}

          {/* History Panel */}
          {history.length > 0 && (
            <div
              className="rounded-2xl overflow-hidden"
              style={{ border: "1px solid rgba(255,255,255,0.07)", background: "rgba(255,255,255,0.015)" }}
            >
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between transition-colors"
                style={{ color: "rgba(255,255,255,0.5)" }}
              >
                <div className="flex items-center gap-2">
                  <Clock size={13} />
                  <span className="text-xs font-medium">Recent Problems</span>
                  <span
                    className="text-xs px-1.5 py-0.5 rounded-full"
                    style={{ background: "rgba(249,115,22,0.15)", color: "#fb923c" }}
                  >
                    {history.length}
                  </span>
                </div>
                <ChevronDown
                  size={14}
                  style={{
                    transform: showHistory ? "rotate(180deg)" : "rotate(0deg)",
                    transition: "transform 0.2s",
                  }}
                />
              </button>

              <AnimatePresence>
                {showHistory && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    style={{ overflow: "hidden" }}
                  >
                    <div
                      className="px-3 pb-3 grid gap-2"
                      style={{ borderTop: "1px solid rgba(255,255,255,0.05)", paddingTop: 12 }}
                    >
                      {history.map((entry) => (
                        <div
                          key={entry.id}
                          className="flex items-center gap-3 rounded-xl px-3 py-2.5 group"
                          style={{
                            background: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.06)",
                          }}
                        >
                          <button
                            className="flex-1 text-left min-w-0"
                            onClick={() => restoreHistory(entry)}
                          >
                            <p
                              className="text-sm font-medium truncate"
                              style={{ color: "rgba(255,255,255,0.8)" }}
                            >
                              {entry.problemTitle}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span
                                className="text-xs px-1.5 py-0.5 rounded font-mono"
                                style={{ background: "rgba(249,115,22,0.1)", color: "#fb923c", fontSize: 10 }}
                              >
                                {entry.pattern}
                              </span>
                              <span className="text-xs" style={{ color: "rgba(255,255,255,0.2)", fontSize: 10 }}>
                                {timeAgo(entry.timestamp)}
                              </span>
                            </div>
                          </button>
                          <button
                            onClick={() => removeFromHistory(entry.id)}
                            className="opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                            style={{ color: "rgba(255,255,255,0.25)" }}
                          >
                            <Trash2 size={13} />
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
