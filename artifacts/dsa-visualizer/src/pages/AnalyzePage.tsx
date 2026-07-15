import { useState, useRef, useMemo } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Loader2, AlertCircle, ArrowRight, Trash2, ChevronDown,
  Clock, Search, Shuffle, Link2,
} from "lucide-react";
import { analyzeProblem } from "@/lib/ai/client";
import { extractProblemFromUrl } from "@/lib/ai/extractProblem";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";
import type { HistoryEntry } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";

interface ExampleDef {
  name: string;
  tag: string;
  difficulty: "Easy" | "Medium" | "Hard";
  text: string;
}

const EXAMPLES: ExampleDef[] = [
  { name: "Two Sum", tag: "Array", difficulty: "Easy", text: "Two Sum\n\nGiven an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]" },
  { name: "Contains Duplicate", tag: "Array", difficulty: "Easy", text: "Contains Duplicate\n\nGiven an integer array nums, return true if any value appears at least twice, and false if every element is distinct.\n\nExample:\nInput: nums = [1,2,3,1]\nOutput: true" },
  { name: "Best Time to Buy & Sell", tag: "Array", difficulty: "Easy", text: "Best Time to Buy and Sell Stock\n\nYou are given an array prices where prices[i] is the price of a stock on day i. Return the maximum profit.\n\nExample:\nInput: prices = [7,1,5,3,6,4]\nOutput: 5" },
  { name: "3Sum", tag: "Array", difficulty: "Medium", text: "3Sum\n\nGiven an integer array nums, return all triplets [nums[i],nums[j],nums[k]] such that they sum to zero.\n\nExample:\nInput: nums = [-1,0,1,2,-1,-4]\nOutput: [[-1,-1,2],[-1,0,1]]" },
  { name: "Valid Anagram", tag: "HashMap", difficulty: "Easy", text: "Valid Anagram\n\nGiven two strings s and t, return true if t is an anagram of s.\n\nExample:\nInput: s = \"anagram\", t = \"nagaram\"\nOutput: true" },
  { name: "Group Anagrams", tag: "HashMap", difficulty: "Medium", text: "Group Anagrams\n\nGiven an array of strings strs, group the anagrams together.\n\nExample:\nInput: strs = [\"eat\",\"tea\",\"tan\",\"ate\",\"nat\",\"bat\"]\nOutput: [[\"bat\"],[\"nat\",\"tan\"],[\"ate\",\"eat\",\"tea\"]]" },
  { name: "Two Sum II", tag: "Two Pointers", difficulty: "Medium", text: "Two Sum II - Input Array Is Sorted\n\nGiven a 1-indexed sorted array, find two numbers that add up to a specific target.\n\nExample:\nInput: numbers = [2,7,11,15], target = 9\nOutput: [1,2]" },
  { name: "Reverse Linked List", tag: "Linked List", difficulty: "Easy", text: "Reverse Linked List\n\nGiven the head of a singly linked list, reverse the list and return the reversed list.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: [5,4,3,2,1]" },
  { name: "Merge Two Sorted Lists", tag: "Linked List", difficulty: "Easy", text: "Merge Two Sorted Lists\n\nMerge two sorted linked lists and return the merged list.\n\nExample:\nInput: list1 = [1,2,4], list2 = [1,3,4]\nOutput: [1,1,2,3,4,4]" },
  { name: "Inorder Traversal", tag: "Tree", difficulty: "Easy", text: "Binary Tree Inorder Traversal\n\nGiven the root of a binary tree, return the inorder traversal of its nodes' values.\n\nExample:\nInput: root = [1,null,2,3]\nOutput: [1,3,2]" },
  { name: "Max Depth Binary Tree", tag: "Tree", difficulty: "Easy", text: "Maximum Depth of Binary Tree\n\nGiven the root of a binary tree, return its maximum depth.\n\nExample:\nInput: root = [3,9,20,null,null,15,7]\nOutput: 3" },
  { name: "Lowest Common Ancestor", tag: "Tree", difficulty: "Medium", text: "Lowest Common Ancestor of a BST\n\nGiven a BST and two nodes p and q, find their lowest common ancestor.\n\nExample:\nInput: root = [6,2,8,0,4,7,9], p = 2, q = 8\nOutput: 6" },
  { name: "Number of Islands", tag: "Graph", difficulty: "Medium", text: "Number of Islands\n\nGiven an m x n 2D binary grid, return the number of islands.\n\nExample:\nInput: grid = [[\"1\",\"1\",\"0\"],[\"1\",\"1\",\"0\"],[\"0\",\"0\",\"1\"]]\nOutput: 2" },
  { name: "Valid Parentheses", tag: "Stack", difficulty: "Easy", text: "Valid Parentheses\n\nGiven a string containing '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nExample:\nInput: s = \"()[]{}\"\nOutput: true" },
  { name: "Min Stack", tag: "Stack", difficulty: "Medium", text: "Min Stack\n\nDesign a stack that supports push, pop, top, and retrieving the minimum element in O(1).\n\nExample:\nminStack.push(-2); minStack.push(0); minStack.push(-3);\nminStack.getMin(); // returns -3" },
  { name: "Flood Fill", tag: "Matrix", difficulty: "Easy", text: "Flood Fill\n\nPerform a flood fill on an image starting from pixel (sr, sc) with a new color.\n\nExample:\nInput: image = [[1,1,1],[1,1,0],[1,0,1]], sr=1, sc=1, color=2\nOutput: [[2,2,2],[2,2,0],[2,0,1]]" },
  { name: "Binary Search", tag: "Binary Search", difficulty: "Easy", text: "Binary Search\n\nGiven a sorted array of integers, return the index of the target, or -1 if not found.\n\nExample:\nInput: nums = [-1,0,3,5,9,12], target = 9\nOutput: 4" },
  { name: "Climbing Stairs", tag: "Dynamic Programming", difficulty: "Easy", text: "Climbing Stairs\n\nYou can climb 1 or 2 steps at a time. How many distinct ways can you climb n steps?\n\nExample:\nInput: n = 3\nOutput: 3" },
  { name: "Coin Change", tag: "Dynamic Programming", difficulty: "Medium", text: "Coin Change\n\nReturn the fewest number of coins that make up the given amount, or -1 if impossible.\n\nExample:\nInput: coins = [1,5,11], amount = 15\nOutput: 3" },
];

const ALL_TAGS = ["All", ...Array.from(new Set(EXAMPLES.map((e) => e.tag)))];
const ALL_DIFFS = ["All", "Easy", "Medium", "Hard"] as const;

function timeAgo(ts: number): string {
  const d = Date.now() - ts;
  const m = Math.floor(d / 60000);
  const h = Math.floor(d / 3600000);
  const dy = Math.floor(d / 86400000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  if (h < 24) return `${h}h ago`;
  return `${dy}d ago`;
}

type InputMode = "text" | "url";

interface Props {
  onResult: (result: AnalysisResult) => void;
  history: HistoryEntry[];
  addToHistory: (result: AnalysisResult, problemText: string) => void;
  removeFromHistory: (id: string) => void;
}

const BORDER = "1px solid rgba(255,255,255,0.1)";
const BORDER_BRT = "1px solid rgba(255,255,255,0.25)";

export function AnalyzePage({ onResult, history, addToHistory, removeFromHistory }: Props) {
  const [, setLocation] = useLocation();
  const [problemText, setProblemText] = useState("");
  const [inputMode, setInputMode] = useState<InputMode>("text");
  const [urlInput, setUrlInput] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeExample, setActiveExample] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [showExamples, setShowExamples] = useState(true);
  const [search, setSearch] = useState("");
  const [filterDiff, setFilterDiff] = useState<string>("All");
  const [filterTag, setFilterTag] = useState<string>("All");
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

  async function handleExtractUrl() {
    if (!urlInput.trim() || extracting) return;
    setExtracting(true);
    setExtractError(null);
    try {
      const { title, fullText } = await extractProblemFromUrl(urlInput.trim());
      setProblemText(fullText);
      setInputMode("text");
      setActiveExample(title || null);
      setTimeout(() => textareaRef.current?.focus(), 80);
    } catch (e) {
      setExtractError(e instanceof Error ? e.message : "Failed to extract problem.");
    } finally {
      setExtracting(false);
    }
  }

  function loadExample(ex: ExampleDef) {
    setProblemText(ex.text);
    setActiveExample(ex.name);
    setInputMode("text");
    setTimeout(() => textareaRef.current?.focus(), 80);
  }

  function loadRandom() {
    loadExample(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);
  }

  const diffBorderColor = { Easy: "rgba(255,255,255,0.2)", Medium: "rgba(255,255,255,0.4)", Hard: "rgba(255,255,255,0.7)" };

  return (
    <div className="min-h-screen flex flex-col dot-grid grain" style={{ background: "#000", fontFamily: "var(--app-font-mono)" }}>

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 flex-shrink-0" style={{ borderBottom: BORDER }}>
        <div className="flex items-center gap-2">
          <span className="font-mono text-sm font-bold" style={{ color: "#fff" }}>DSA.TRACE</span>
          <span className="cursor-blink font-mono" style={{ color: "rgba(255,255,255,0.5)" }}>▌</span>
        </div>
        <div className="flex items-center gap-2">
          {stats.streak > 0 && (
            <span className="font-mono text-xs border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.5)" }}>
              streak:{stats.streak}
            </span>
          )}
          {stats.xp > 0 && (
            <span className="hidden sm:inline font-mono text-xs border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.4)" }}>
              xp:{stats.xp}
            </span>
          )}
          {stats.solved > 0 && (
            <span className="font-mono text-xs border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.4)" }}>
              solved:{stats.solved}
            </span>
          )}
          <span className="hidden sm:inline font-mono text-xs" style={{ color: "rgba(255,255,255,0.18)" }}>
            groq/llama-3.3-70b
          </span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-8 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-2xl flex flex-col gap-5"
        >

          {/* ── Hero ───────────────────────────────────────── */}
          <div>
            <p className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.25)" }}>
              $ dsa-trace --analyze
            </p>
            <h1 className="font-mono text-3xl sm:text-4xl font-black leading-tight tracking-tight mb-2" style={{ color: "#fff" }}>
              Paste a problem.<br />Watch it execute.
            </h1>
            <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
              AI builds step-by-step dry-runs with live data structure animation, code sync, and variable tracking.
            </p>
          </div>

          {/* ── Example bank ──────────────────────────────── */}
          <div className="border" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
            <div
              className="px-3 py-2.5 flex items-center gap-2 cursor-pointer select-none"
              style={{ borderBottom: showExamples ? BORDER : "none" }}
              onClick={() => setShowExamples((v) => !v)}
            >
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.3)" }}>
                ── load example
              </span>
              <span className="font-mono text-xs border px-1.5" style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.4)" }}>
                {EXAMPLES.length}
              </span>
              <button
                onClick={(e) => { e.stopPropagation(); loadRandom(); }}
                className="flex items-center gap-1 font-mono text-xs border px-2 py-0.5 ml-2 transition-all hover:bg-white hover:text-black"
                style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.5)" }}
                title="Load a random problem"
              >
                <Shuffle size={10} />
                RANDOM
              </button>
              <span
                className="ml-auto font-mono text-xs"
                style={{ color: "rgba(255,255,255,0.2)" }}
              >
                {showExamples ? "−" : "+"}
              </span>
            </div>

            <AnimatePresence initial={false}>
              {showExamples && (
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: "auto" }}
                  exit={{ height: 0 }}
                  style={{ overflow: "hidden" }}
                >
                  <div className="p-3 flex flex-col gap-2">
                    {/* Search */}
                    <div className="flex items-center gap-2 border px-3 py-1.5" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
                      <Search size={11} style={{ color: "rgba(255,255,255,0.2)", flexShrink: 0 }} />
                      <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="search problems..."
                        className="flex-1 bg-transparent font-mono text-xs outline-none"
                        style={{ color: "rgba(255,255,255,0.7)", caretColor: "#fff" }}
                      />
                      {search && (
                        <button onClick={() => setSearch("")} className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
                          ×
                        </button>
                      )}
                    </div>

                    {/* Difficulty */}
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>diff:</span>
                      {ALL_DIFFS.map((d) => (
                        <button
                          key={d}
                          onClick={() => setFilterDiff(d)}
                          className="font-mono text-xs border px-2 py-0.5 transition-all"
                          style={{
                            background: filterDiff === d ? "#fff" : "transparent",
                            borderColor: filterDiff === d ? "#fff" : "rgba(255,255,255,0.12)",
                            color: filterDiff === d ? "#000" : "rgba(255,255,255,0.35)",
                            fontWeight: filterDiff === d ? 700 : 400,
                          }}
                        >
                          {d}
                        </button>
                      ))}
                    </div>

                    {/* Pattern */}
                    <div className="flex items-start gap-1.5 flex-wrap">
                      <span className="font-mono text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.2)" }}>tag:</span>
                      <div className="flex flex-wrap gap-1">
                        {ALL_TAGS.map((t) => (
                          <button
                            key={t}
                            onClick={() => setFilterTag(t)}
                            className="font-mono text-xs border px-2 py-0.5 transition-all"
                            style={{
                              background: filterTag === t ? "#fff" : "transparent",
                              borderColor: filterTag === t ? "#fff" : "rgba(255,255,255,0.1)",
                              color: filterTag === t ? "#000" : "rgba(255,255,255,0.3)",
                              fontWeight: filterTag === t ? 700 : 400,
                              fontSize: 10,
                            }}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Results */}
                    {filteredExamples.length === 0 ? (
                      <p className="font-mono text-xs py-3 text-center" style={{ color: "rgba(255,255,255,0.2)" }}>
                        no matches
                      </p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {filteredExamples.map((ex) => {
                          const isActive = activeExample === ex.name;
                          return (
                            <button
                              key={ex.name}
                              onClick={() => loadExample(ex)}
                              className="font-mono text-xs border px-2.5 py-1 transition-all hover:bg-white hover:text-black hover:border-white"
                              style={{
                                background: isActive ? "#fff" : "transparent",
                                borderColor: isActive ? "#fff" : "rgba(255,255,255,0.12)",
                                color: isActive ? "#000" : "rgba(255,255,255,0.5)",
                                fontWeight: isActive ? 700 : 400,
                              }}
                            >
                              {ex.name}
                              <span className="ml-1.5" style={{ color: isActive ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.2)", fontSize: 9 }}>
                                [{ex.tag[0]}]
                              </span>
                              <span
                                className="ml-1 border px-0.5"
                                style={{ borderColor: isActive ? "rgba(0,0,0,0.3)" : diffBorderColor[ex.difficulty], color: isActive ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.4)", fontSize: 9 }}
                              >
                                {ex.difficulty[0]}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Terminal input ─────────────────────────────── */}
          <div className="border term-focus" style={{ borderColor: "rgba(255,255,255,0.15)" }}>
            {/* Tab bar */}
            <div className="flex items-center" style={{ borderBottom: BORDER }}>
              {/* macOS dots */}
              <div className="flex gap-1.5 px-3">
                <div className="w-2.5 h-2.5" style={{ background: "rgba(255,255,255,0.08)", borderRadius: "50%" }} />
                <div className="w-2.5 h-2.5" style={{ background: "rgba(255,255,255,0.08)", borderRadius: "50%" }} />
                <div className="w-2.5 h-2.5" style={{ background: "rgba(255,255,255,0.08)", borderRadius: "50%" }} />
              </div>
              <button
                onClick={() => setInputMode("text")}
                className="font-mono text-xs px-4 py-2 transition-all"
                style={{
                  background: inputMode === "text" ? "#fff" : "transparent",
                  color: inputMode === "text" ? "#000" : "rgba(255,255,255,0.3)",
                  fontWeight: inputMode === "text" ? 700 : 400,
                  borderRight: BORDER,
                  borderLeft: "1px solid rgba(255,255,255,0.1)",
                }}
              >
                TEXT
              </button>
              <button
                onClick={() => setInputMode("url")}
                className="flex items-center gap-1.5 font-mono text-xs px-4 py-2 transition-all"
                style={{
                  background: inputMode === "url" ? "#fff" : "transparent",
                  color: inputMode === "url" ? "#000" : "rgba(255,255,255,0.3)",
                  fontWeight: inputMode === "url" ? 700 : 400,
                  borderRight: BORDER,
                }}
              >
                <Link2 size={10} />
                URL
              </button>
              {problemText.trim() && (
                <span className="ml-auto pr-3 font-mono text-xs" style={{ color: "rgba(255,255,255,0.15)" }}>
                  {problemText.length} chars
                </span>
              )}
            </div>

            {/* URL mode */}
            {inputMode === "url" && (
              <div className="p-3 flex flex-col gap-2" style={{ borderBottom: BORDER }}>
                <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
                  › paste a LeetCode or HackerRank URL — AI recalls the problem from training data
                </p>
                <div className="flex gap-2">
                  <div
                    className="flex-1 flex items-center gap-2 border px-3 py-2"
                    style={{ borderColor: "rgba(255,255,255,0.15)" }}
                  >
                    <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>$</span>
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => { setUrlInput(e.target.value); setExtractError(null); }}
                      onKeyDown={(e) => e.key === "Enter" && handleExtractUrl()}
                      placeholder="https://leetcode.com/problems/two-sum/"
                      className="flex-1 bg-transparent font-mono text-xs outline-none"
                      style={{ color: "rgba(255,255,255,0.75)", caretColor: "#fff" }}
                      disabled={extracting}
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={handleExtractUrl}
                    disabled={extracting || !urlInput.trim()}
                    className="flex items-center gap-1.5 font-mono text-xs px-4 py-2 border transition-all disabled:opacity-30"
                    style={{
                      background: extracting || !urlInput.trim() ? "transparent" : "#fff",
                      borderColor: extracting || !urlInput.trim() ? "rgba(255,255,255,0.1)" : "#fff",
                      color: extracting || !urlInput.trim() ? "rgba(255,255,255,0.3)" : "#000",
                      fontWeight: 700,
                    }}
                  >
                    {extracting ? (
                      <><Loader2 size={12} className="animate-spin" />WAIT</>
                    ) : (
                      <>EXTRACT →</>
                    )}
                  </button>
                </div>
                {extractError && (
                  <div className="flex items-center gap-2 font-mono text-xs" style={{ color: "rgba(255,100,100,0.8)" }}>
                    <AlertCircle size={11} />
                    {extractError}
                  </div>
                )}
              </div>
            )}

            {/* Text textarea */}
            <div style={{ background: "rgba(0,0,0,0.4)" }}>
              <div className="flex">
                <div
                  className="flex-shrink-0 pt-4 pl-4 pr-2 font-mono text-sm"
                  style={{ color: "rgba(255,255,255,0.25)" }}
                >
                  ›
                </div>
                <textarea
                  ref={textareaRef}
                  value={problemText}
                  onChange={(e) => { setProblemText(e.target.value); setActiveExample(null); }}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAnalyze(); }}
                  placeholder={"paste problem here...\n\ninclude:\n  • title & description\n  • example input/output\n\nctrl+enter to analyze"}
                  className="flex-1 bg-transparent py-4 pr-4 font-mono text-sm resize-none outline-none leading-relaxed"
                  style={{ color: "rgba(255,255,255,0.75)", caretColor: "#fff", minHeight: 160 }}
                  rows={9}
                  disabled={loading}
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Footer */}
            <div
              className="px-4 py-2.5 flex items-center justify-between gap-3"
              style={{ borderTop: BORDER }}
            >
              <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.15)" }}>
                ctrl+↵ to analyze
              </span>
              <div className="flex items-center gap-2">
                {problemText.trim() && !loading && (
                  <button
                    onClick={() => { setProblemText(""); setActiveExample(null); }}
                    className="font-mono text-xs transition-colors"
                    style={{ color: "rgba(255,255,255,0.2)" }}
                  >
                    clear
                  </button>
                )}
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !problemText.trim()}
                  className="flex items-center gap-2 font-mono text-xs px-5 py-2 border font-bold transition-all disabled:opacity-25"
                  style={{
                    background: loading || !problemText.trim() ? "transparent" : "#fff",
                    borderColor: loading || !problemText.trim() ? "rgba(255,255,255,0.12)" : "#fff",
                    color: loading || !problemText.trim() ? "rgba(255,255,255,0.25)" : "#000",
                  }}
                >
                  {loading ? (
                    <><Loader2 size={12} className="animate-spin" />ANALYZING...</>
                  ) : (
                    <>ANALYZE <ArrowRight size={12} /></>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* ── Error ─────────────────────────────────────── */}
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="border px-4 py-3 flex items-start gap-2"
                style={{ borderColor: "rgba(255,60,60,0.4)", background: "rgba(255,60,60,0.05)" }}
              >
                <AlertCircle size={13} className="flex-shrink-0 mt-0.5" style={{ color: "rgba(255,100,100,0.8)" }} />
                <div>
                  <p className="font-mono text-xs" style={{ color: "rgba(255,180,180,0.9)" }}>{error}</p>
                  <button onClick={handleAnalyze} className="font-mono text-xs mt-1 underline" style={{ color: "rgba(255,100,100,0.6)" }}>
                    try again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── History ────────────────────────────────────── */}
          {history.length > 0 && (
            <div className="border" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
              <button
                onClick={() => setShowHistory((v) => !v)}
                className="w-full px-3 py-2.5 flex items-center gap-2 transition-colors"
                style={{ borderBottom: showHistory ? BORDER : "none" }}
              >
                <Clock size={11} style={{ color: "rgba(255,255,255,0.2)" }} />
                <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.25)" }}>
                  ── recent sessions
                </span>
                <span className="font-mono text-xs border px-1" style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.35)" }}>
                  {history.length}
                </span>
                <ChevronDown size={11} style={{ marginLeft: "auto", color: "rgba(255,255,255,0.2)", transform: showHistory ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
              </button>

              <AnimatePresence>
                {showHistory && (
                  <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} style={{ overflow: "hidden" }}>
                    <div className="p-2 flex flex-col gap-1">
                      {history.map((entry) => (
                        <div
                          key={entry.id}
                          className="group flex items-center gap-3 px-3 py-2 cursor-pointer border transition-all hover:border-white/25"
                          style={{ borderColor: "rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)" }}
                          onClick={() => { onResult(entry.result); setLocation("/visualize"); }}
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-mono text-xs font-semibold truncate" style={{ color: "rgba(255,255,255,0.7)" }}>
                              {entry.problemTitle}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="font-mono border px-1" style={{ borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.3)", fontSize: 9 }}>
                                {entry.pattern}
                              </span>
                              <span className="font-mono" style={{ color: "rgba(255,255,255,0.18)", fontSize: 9 }}>
                                {timeAgo(entry.timestamp)}
                              </span>
                            </div>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); removeFromHistory(entry.id); }}
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            style={{ color: "rgba(255,255,255,0.2)" }}
                          >
                            <Trash2 size={11} />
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
