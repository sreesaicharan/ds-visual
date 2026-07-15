import { useState, useRef, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2, AlertCircle, ArrowRight, Trash2, ChevronDown,
  Clock, Cpu, TerminalSquare, Search, Flame, Zap, Trophy,
} from "lucide-react";
import { analyzeProblem } from "@/lib/ai/client";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";
import type { HistoryEntry } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";

// ── Example bank ──────────────────────────────────────────────────────────

interface ExampleDef {
  name: string;
  tag: string;
  difficulty: "Easy" | "Medium" | "Hard";
  color: string;
  text: string;
}

const EXAMPLES: ExampleDef[] = [
  {
    name: "Two Sum",
    tag: "Array",
    difficulty: "Easy",
    color: "#f97316",
    text: `Two Sum\n\nGiven an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]`,
  },
  {
    name: "Contains Duplicate",
    tag: "Array",
    difficulty: "Easy",
    color: "#f97316",
    text: `Contains Duplicate\n\nGiven an integer array nums, return true if any value appears at least twice, and false if every element is distinct.\n\nExample:\nInput: nums = [1,2,3,1]\nOutput: true`,
  },
  {
    name: "Best Time to Buy & Sell",
    tag: "Array",
    difficulty: "Easy",
    color: "#f97316",
    text: `Best Time to Buy and Sell Stock\n\nYou are given an array prices where prices[i] is the price of a stock on day i. Return the maximum profit.\n\nExample:\nInput: prices = [7,1,5,3,6,4]\nOutput: 5`,
  },
  {
    name: "3Sum",
    tag: "Array",
    difficulty: "Medium",
    color: "#f97316",
    text: `3Sum\n\nGiven an integer array nums, return all triplets [nums[i],nums[j],nums[k]] such that they sum to zero.\n\nExample:\nInput: nums = [-1,0,1,2,-1,-4]\nOutput: [[-1,-1,2],[-1,0,1]]`,
  },
  {
    name: "Valid Anagram",
    tag: "HashMap",
    difficulty: "Easy",
    color: "#06b6d4",
    text: `Valid Anagram\n\nGiven two strings s and t, return true if t is an anagram of s.\n\nExample:\nInput: s = "anagram", t = "nagaram"\nOutput: true`,
  },
  {
    name: "Group Anagrams",
    tag: "HashMap",
    difficulty: "Medium",
    color: "#06b6d4",
    text: `Group Anagrams\n\nGiven an array of strings strs, group the anagrams together.\n\nExample:\nInput: strs = ["eat","tea","tan","ate","nat","bat"]\nOutput: [["bat"],["nat","tan"],["ate","eat","tea"]]`,
  },
  {
    name: "Two Sum II",
    tag: "Two Pointers",
    difficulty: "Medium",
    color: "#8b5cf6",
    text: `Two Sum II - Input Array Is Sorted\n\nGiven a 1-indexed sorted array, find two numbers that add up to a specific target.\n\nExample:\nInput: numbers = [2,7,11,15], target = 9\nOutput: [1,2]`,
  },
  {
    name: "Reverse Linked List",
    tag: "Linked List",
    difficulty: "Easy",
    color: "#3b82f6",
    text: `Reverse Linked List\n\nGiven the head of a singly linked list, reverse the list and return the reversed list.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: [5,4,3,2,1]`,
  },
  {
    name: "Merge Two Sorted Lists",
    tag: "Linked List",
    difficulty: "Easy",
    color: "#3b82f6",
    text: `Merge Two Sorted Lists\n\nMerge two sorted linked lists and return the merged list.\n\nExample:\nInput: list1 = [1,2,4], list2 = [1,3,4]\nOutput: [1,1,2,3,4,4]`,
  },
  {
    name: "Inorder Traversal",
    tag: "Tree",
    difficulty: "Easy",
    color: "#10b981",
    text: `Binary Tree Inorder Traversal\n\nGiven the root of a binary tree, return the inorder traversal of its nodes' values.\n\nExample:\nInput: root = [1,null,2,3]\nOutput: [1,3,2]`,
  },
  {
    name: "Max Depth of Binary Tree",
    tag: "Tree",
    difficulty: "Easy",
    color: "#10b981",
    text: `Maximum Depth of Binary Tree\n\nGiven the root of a binary tree, return its maximum depth.\n\nExample:\nInput: root = [3,9,20,null,null,15,7]\nOutput: 3`,
  },
  {
    name: "Lowest Common Ancestor",
    tag: "Tree",
    difficulty: "Medium",
    color: "#10b981",
    text: `Lowest Common Ancestor of a BST\n\nGiven a binary search tree and two nodes p and q, find their lowest common ancestor.\n\nExample:\nInput: root = [6,2,8,0,4,7,9], p = 2, q = 8\nOutput: 6`,
  },
  {
    name: "Number of Islands",
    tag: "Graph",
    difficulty: "Medium",
    color: "#f59e0b",
    text: `Number of Islands\n\nGiven an m x n 2D binary grid, return the number of islands.\n\nExample:\nInput: grid = [["1","1","0"],["1","1","0"],["0","0","1"]]\nOutput: 2`,
  },
  {
    name: "Valid Parentheses",
    tag: "Stack",
    difficulty: "Easy",
    color: "#38bdf8",
    text: `Valid Parentheses\n\nGiven a string containing '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nExample:\nInput: s = "()[]{}" \nOutput: true`,
  },
  {
    name: "Min Stack",
    tag: "Stack",
    difficulty: "Medium",
    color: "#38bdf8",
    text: `Min Stack\n\nDesign a stack that supports push, pop, top, and retrieving the minimum element in O(1).\n\nExample:\nminStack.push(-2); minStack.push(0); minStack.push(-3);\nminStack.getMin(); // returns -3`,
  },
  {
    name: "Flood Fill",
    tag: "Matrix",
    difficulty: "Easy",
    color: "#e879f9",
    text: `Flood Fill\n\nPerform a flood fill on an image starting from pixel (sr, sc) with a new color.\n\nExample:\nInput: image = [[1,1,1],[1,1,0],[1,0,1]], sr=1, sc=1, color=2\nOutput: [[2,2,2],[2,2,0],[2,0,1]]`,
  },
  {
    name: "Binary Search",
    tag: "Binary Search",
    difficulty: "Easy",
    color: "#a78bfa",
    text: `Binary Search\n\nGiven a sorted array of integers, return the index of the target, or -1 if not found.\n\nExample:\nInput: nums = [-1,0,3,5,9,12], target = 9\nOutput: 4`,
  },
  {
    name: "Climbing Stairs",
    tag: "Dynamic Programming",
    difficulty: "Easy",
    color: "#fb923c",
    text: `Climbing Stairs\n\nYou can climb 1 or 2 steps at a time. How many distinct ways can you climb n steps?\n\nExample:\nInput: n = 3\nOutput: 3`,
  },
  {
    name: "Coin Change",
    tag: "Dynamic Programming",
    difficulty: "Medium",
    color: "#fb923c",
    text: `Coin Change\n\nReturn the fewest number of coins that make up the given amount, or -1 if impossible.\n\nExample:\nInput: coins = [1,5,11], amount = 15\nOutput: 3`,
  },
];

const DIFFICULTY_STYLE = {
  Easy: { bg: "rgba(16,185,129,0.1)", color: "#34d399", border: "rgba(16,185,129,0.2)" },
  Medium: { bg: "rgba(245,158,11,0.1)", color: "#fbbf24", border: "rgba(245,158,11,0.2)" },
  Hard: { bg: "rgba(239,68,68,0.1)", color: "#f87171", border: "rgba(239,68,68,0.2)" },
};

const ALL_TAGS = ["All", ...Array.from(new Set(EXAMPLES.map((e) => e.tag)))];
const ALL_DIFFS = ["All", "Easy", "Medium", "Hard"] as const;

// ── Utils ──────────────────────────────────────────────────────────────────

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

// ── Props ──────────────────────────────────────────────────────────────────

interface Props {
  onResult: (result: AnalysisResult) => void;
  history: HistoryEntry[];
  addToHistory: (result: AnalysisResult, problemText: string) => void;
  removeFromHistory: (id: string) => void;
}

// ── Component ──────────────────────────────────────────────────────────────

export function AnalyzePage({ onResult, history, addToHistory, removeFromHistory }: Props) {
  const [, setLocation] = useLocation();
  const [problemText, setProblemText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [search, setSearch] = useState("");
  const [filterDiff, setFilterDiff] = useState<string>("All");
  const [filterTag, setFilterTag] = useState<string>("All");
  const [showExamples, setShowExamples] = useState(true);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const stats = computeStats(history);

  const filteredExamples = useMemo(() => {
    return EXAMPLES.filter((ex) => {
      const q = search.toLowerCase();
      const matchSearch = !q || ex.name.toLowerCase().includes(q) || ex.tag.toLowerCase().includes(q);
      const matchDiff = filterDiff === "All" || ex.difficulty === filterDiff;
      const matchTag = filterTag === "All" || ex.tag === filterTag;
      return matchSearch && matchDiff && matchTag;
    });
  }, [search, filterDiff, filterTag]);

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

  function loadExample(ex: ExampleDef) {
    setProblemText(ex.text);
    setActiveExample(ex.name);
    setTimeout(() => textareaRef.current?.focus(), 80);
  }

  return (
    <div
      className="min-h-screen flex flex-col dot-grid grain"
      style={{ background: "#060a14" }}
    >
      {/* ── Header ─────────────────────────────────────────────── */}
      <header
        className="px-4 sm:px-6 py-3 flex items-center justify-between flex-shrink-0 gap-3"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}
      >
        {/* Logo */}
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
            className="font-mono text-sm font-bold tracking-tight"
            style={{ color: "rgba(255,255,255,0.9)" }}
          >
            DSA<span style={{ color: "#14b8a6" }}>.</span>TRACE
          </span>
        </div>

        {/* Stats bar */}
        <div className="flex items-center gap-2 flex-shrink-0">
          {stats.streak > 0 && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{ background: "rgba(251,146,60,0.1)", border: "1px solid rgba(251,146,60,0.2)" }}
            >
              <Flame size={11} style={{ color: "#fb923c" }} />
              <span className="font-mono text-xs font-semibold" style={{ color: "#fb923c" }}>
                {stats.streak}
              </span>
            </div>
          )}
          {stats.xp > 0 && (
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{ background: "rgba(20,184,166,0.08)", border: "1px solid rgba(20,184,166,0.15)" }}
            >
              <Zap size={11} style={{ color: "#2dd4bf" }} />
              <span className="font-mono text-xs font-semibold" style={{ color: "#2dd4bf" }}>
                {stats.xp} XP
              </span>
            </div>
          )}
          {stats.solved > 0 && (
            <div
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full"
              style={{ background: "rgba(52,211,153,0.08)", border: "1px solid rgba(52,211,153,0.15)" }}
            >
              <Trophy size={11} style={{ color: "#34d399" }} />
              <span className="font-mono text-xs font-semibold" style={{ color: "#34d399" }}>
                {stats.solved}
              </span>
            </div>
          )}
          <div
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full"
            style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
          >
            <Cpu size={11} style={{ color: "#14b8a6" }} />
            <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              Groq · Llama-3.3-70B
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-6 sm:py-10 gap-6 sm:gap-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl flex flex-col gap-6"
        >
          {/* ── Hero ─────────────────────────────────────────── */}
          <div>
            <p
              className="font-mono text-xs uppercase tracking-widest mb-2"
              style={{ color: "rgba(20,184,166,0.7)" }}
            >
              ◈ Algorithm Visualizer
            </p>
            <h1
              className="text-3xl sm:text-4xl font-bold leading-tight tracking-tight mb-3"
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

          {/* ── Searchable Example Bank ───────────────────────── */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{ border: "1px solid rgba(255,255,255,0.07)" }}
          >
            {/* Header */}
            <button
              onClick={() => setShowExamples((v) => !v)}
              className="w-full px-4 py-3 flex items-center gap-3 text-left"
              style={{ background: "rgba(255,255,255,0.02)" }}
            >
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.35)" }}>
                Load example
              </span>
              <span
                className="font-mono text-xs px-1.5 py-0.5 rounded"
                style={{ background: "rgba(20,184,166,0.12)", color: "#2dd4bf" }}
              >
                {EXAMPLES.length}
              </span>
              <ChevronDown
                size={13}
                style={{
                  marginLeft: "auto",
                  color: "rgba(255,255,255,0.2)",
                  transform: showExamples ? "rotate(180deg)" : "none",
                  transition: "transform 0.2s",
                }}
              />
            </button>

            <AnimatePresence initial={false}>
              {showExamples && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  style={{ overflow: "hidden" }}
                >
                  <div
                    className="px-4 pb-4 pt-3 flex flex-col gap-3"
                    style={{ borderTop: "1px solid rgba(255,255,255,0.05)" }}
                  >
                    {/* Search + filters */}
                    <div className="flex flex-col gap-2">
                      {/* Search box */}
                      <div
                        className="flex items-center gap-2 rounded-lg px-3 py-2"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
                      >
                        <Search size={13} style={{ color: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
                        <input
                          type="text"
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                          placeholder="Search problems…"
                          className="flex-1 bg-transparent text-sm outline-none font-mono"
                          style={{ color: "rgba(255,255,255,0.7)", caretColor: "#14b8a6" }}
                        />
                        {search && (
                          <button
                            onClick={() => setSearch("")}
                            className="text-xs"
                            style={{ color: "rgba(255,255,255,0.2)" }}
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {/* Difficulty filter */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
                          Difficulty:
                        </span>
                        {ALL_DIFFS.map((d) => (
                          <button
                            key={d}
                            onClick={() => setFilterDiff(d)}
                            className="px-2 py-0.5 rounded-full text-xs font-medium transition-all"
                            style={{
                              background: filterDiff === d ? "rgba(20,184,166,0.15)" : "rgba(255,255,255,0.03)",
                              border: `1px solid ${filterDiff === d ? "rgba(20,184,166,0.3)" : "rgba(255,255,255,0.07)"}`,
                              color: filterDiff === d ? "#2dd4bf" : "rgba(255,255,255,0.35)",
                            }}
                          >
                            {d}
                          </button>
                        ))}
                      </div>

                      {/* Tag filter */}
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
                          Pattern:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {ALL_TAGS.map((t) => (
                            <button
                              key={t}
                              onClick={() => setFilterTag(t)}
                              className="px-2 py-0.5 rounded-full text-xs font-medium transition-all"
                              style={{
                                background: filterTag === t ? "rgba(20,184,166,0.15)" : "rgba(255,255,255,0.03)",
                                border: `1px solid ${filterTag === t ? "rgba(20,184,166,0.3)" : "rgba(255,255,255,0.07)"}`,
                                color: filterTag === t ? "#2dd4bf" : "rgba(255,255,255,0.35)",
                              }}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Results */}
                    {filteredExamples.length === 0 ? (
                      <p className="text-sm text-center py-4" style={{ color: "rgba(255,255,255,0.2)" }}>
                        No examples match — try a different filter.
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-2">
                        {filteredExamples.map((ex) => {
                          const diffStyle = DIFFICULTY_STYLE[ex.difficulty];
                          const isActive = activeExample === ex.name;
                          return (
                            <motion.button
                              key={ex.name}
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.97 }}
                              onClick={() => loadExample(ex)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all"
                              style={{
                                background: isActive ? `${ex.color}15` : "rgba(255,255,255,0.03)",
                                border: `1px solid ${isActive ? `${ex.color}50` : "rgba(255,255,255,0.07)"}`,
                                color: isActive ? ex.color : "rgba(255,255,255,0.5)",
                              }}
                            >
                              <span
                                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                style={{ background: ex.color }}
                              />
                              {ex.name}
                              <span
                                className="font-mono hidden sm:inline"
                                style={{ fontSize: 9, color: "rgba(255,255,255,0.25)" }}
                              >
                                [{ex.tag}]
                              </span>
                              <span
                                className="px-1 rounded text-xs font-semibold"
                                style={{
                                  background: diffStyle.bg,
                                  color: diffStyle.color,
                                  border: `1px solid ${diffStyle.border}`,
                                  fontSize: 9,
                                  lineHeight: "14px",
                                }}
                              >
                                {ex.difficulty[0]}
                              </span>
                            </motion.button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Terminal Input ────────────────────────────────── */}
          <div
            className="rounded-2xl overflow-hidden glow-focus"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          >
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
                {problemText.trim() && <span style={{ color: "#14b8a6" }}> ✓</span>}
              </span>
              {problemText.length > 0 && (
                <span className="ml-auto font-mono text-xs" style={{ color: "rgba(255,255,255,0.15)" }}>
                  {problemText.length}ch
                </span>
              )}
            </div>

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
                    <><Loader2 size={14} className="animate-spin" /><span>Analyzing…</span></>
                  ) : (
                    <><span>Analyze</span><ArrowRight size={14} /></>
                  )}
                </motion.button>
              </div>
            </div>
          </div>

          {/* ── Error ────────────────────────────────────────── */}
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
                  <button onClick={handleAnalyze} className="mt-1.5 text-xs text-red-400 underline">
                    Try again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Recent Sessions ──────────────────────────────── */}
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
