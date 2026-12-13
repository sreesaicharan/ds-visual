import { useState, useRef, useMemo, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Loader2, AlertCircle, ArrowRight, Trash2,
  Clock, Search, Shuffle, Link2, X, Flame, Zap, Trophy,
  Grid3x3, Hash, ArrowLeftRight, GitBranch, Network, Layers, Table2, TrendingUp,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { analyzeProblem, API_BASE_URL } from "@/lib/ai/client";
import { extractProblemFromUrl } from "@/lib/ai/extractProblem";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";
import type { HistoryEntry } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";
import { HeroVisual } from "@/components/HeroVisual";

interface ExampleDef {
  name: string;
  tag: string;
  difficulty: "Easy" | "Medium" | "Hard";
  text: string;
}

const EXAMPLES: ExampleDef[] = [
  { name: "Two Sum", tag: "Array", difficulty: "Easy", text: "Two Sum\n\nGiven an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nExample:\nInput: nums = [2,7,11,15], target = 9\nOutput: [0,1]" },
  { name: "Contains Duplicate", tag: "Array", difficulty: "Easy", text: "Contains Duplicate\n\nGiven an integer array nums, return true if any value appears at least twice, and false if every element is distinct.\n\nExample:\nInput: nums = [1,2,3,1]\nOutput: true" },
  { name: "Best Time to Buy & Sell", tag: "Array", difficulty: "Easy", text: "Best Time to Buy and Sell Stock\n\nYou are given an array prices where prices[i] is the price of a stock on day i. Return the maximum profit.\n\nExample:\nInput: nums = [7,1,5,3,6,4]\nOutput: 5" },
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

const DIFF_DOT: Record<string, string> = {
  Easy: "var(--ok)",
  Medium: "var(--signal)",
  Hard: "var(--bad)",
};

const TAG_ICON: Record<string, LucideIcon> = {
  Array: Grid3x3,
  HashMap: Hash,
  "Two Pointers": ArrowLeftRight,
  "Linked List": Link2,
  Tree: GitBranch,
  Graph: Network,
  Stack: Layers,
  Matrix: Table2,
  "Binary Search": Search,
  "Dynamic Programming": TrendingUp,
};

/** Cosmetic stages shown on the button while the real request is pending. */
const ANALYZE_STAGES = ["Parsing", "Planning", "Tracing"] as const;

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

/** Map typed API errors to a clear, user-facing message per failure kind. */
function describeAnalyzeError(err: unknown): string {
  if (!(err instanceof AnalysisError)) return "Something went wrong. Try again.";
  if (err.status === 504 || err.code === "timeout")
    return "The AI request timed out (45s). Please try again.";
  if (err.status === 400 || err.status === 413)
    return "Your problem text was rejected — it may be too long (max ~8,000 characters) or malformed.";
  if (err.code === "network")
    return "Network error — could not reach the server. Check your connection and try again.";
  if (err.code === "invalid_response")
    return "The server returned an invalid response. Please try again.";
  return err.message;
}

type InputMode = "text" | "url";

interface Props {
  onResult: (result: AnalysisResult) => void;
  history: HistoryEntry[];
  addToHistory: (result: AnalysisResult, problemText: string) => void;
  removeFromHistory: (id: string) => void;
}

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
  const [search, setSearch] = useState("");
  const [filterDiff, setFilterDiff] = useState<string>("All");
  const [filterTag, setFilterTag] = useState<string>("All");
  const [stage, setStage] = useState(0);
  const [online, setOnline] = useState(() => navigator.onLine);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const [retrySecs, setRetrySecs] = useState(0);
  const [slowRequest, setSlowRequest] = useState(false);
  const lastSubmitRef = useRef(0);
  const retrySecsRef = useRef(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const stats = computeStats(history);
  const xpIntoLevel = stats.xp % 50;
  const xpPct = (xpIntoLevel / 50) * 100;

  // Cosmetic stage cycle — purely timer-based while `loading` is true.
  // It never implies success; on error the button resets and a toast fires.
  useEffect(() => {
    if (!loading) {
      setStage(0);
      return;
    }
    const id = window.setInterval(() => {
      setStage((s) => Math.min(s + 1, ANALYZE_STAGES.length - 1));
    }, 1400);
    return () => window.clearInterval(id);
  }, [loading]);

  // Online/offline tracking — banner + disabled Analyze while offline.
  useEffect(() => {
    const goOnline = () => setOnline(true);
    const goOffline = () => setOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Header API indicator — poll /api/healthz on load, then every 30s.
  useEffect(() => {
    let cancelled = false;
    const check = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/healthz`);
        if (!cancelled) setApiOnline(res.ok);
      } catch {
        if (!cancelled) setApiOnline(false);
      }
    };
    check();
    const id = window.setInterval(check, 30_000);
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  // 429 countdown — ticks the toast each second, re-enables Analyze at zero.
  useEffect(() => {
    if (retrySecs <= 0) return;
    const id = window.setInterval(() => {
      const next = Math.max(0, retrySecsRef.current - 1);
      retrySecsRef.current = next;
      setRetrySecs(next);
      if (next > 0) {
        toast.loading(`Too many requests — retry in ${next}s`, { id: "analyze-rate-limit" });
      } else {
        toast.success("Rate limit ended — you can analyze again", {
          id: "analyze-rate-limit",
          duration: 3000,
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retrySecs > 0]);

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
    if (!online) {
      toast.error("You're offline", { description: "Reconnect to analyze a problem." });
      return;
    }
    if (retrySecsRef.current > 0) return;
    const now = Date.now();
    if (now - lastSubmitRef.current < 2000) return; // 2s double-submit cooldown
    lastSubmitRef.current = now;

    setLoading(true);
    setError(null);
    setStage(0);
    setSlowRequest(false);
    const slowTimer = window.setTimeout(() => setSlowRequest(true), 4000);
    try {
      const result = await analyzeProblem(problemText);
      addToHistory(result, problemText);
      onResult(result);
      setLocation("/visualize");
    } catch (err) {
      setStage(0);
      if (err instanceof AnalysisError && err.status === 429) {
        const secs = Math.max(1, err.retryAfter ?? 30);
        retrySecsRef.current = secs;
        setRetrySecs(secs);
        setError(`Rate limited — try again in ${secs}s. Your text above is preserved.`);
        toast.loading(`Too many requests — retry in ${secs}s`, {
          id: "analyze-rate-limit",
          duration: secs * 1000 + 5000,
          action: { label: "Retry", onClick: () => handleAnalyze() },
        });
        return;
      }
      const message = describeAnalyzeError(err);
      setError(message);
      toast.error("Analysis failed", {
        description: message,
        action: { label: "Retry", onClick: () => handleAnalyze() },
      });
    } finally {
      window.clearTimeout(slowTimer);
      setSlowRequest(false);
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

  const canAnalyze = !!problemText.trim() && !loading && online && retrySecs === 0;

  return (
    <div className="min-h-screen flex flex-col dot-grid grain" style={{ background: "var(--ink)" }}>
      {!online && (
        <div
          className="flex-shrink-0 text-center font-mono text-xs py-2 px-4 border-b border-line"
          style={{ background: "var(--bad)", color: "var(--ink)" }}
        >
          you're offline — analyze is disabled until you reconnect
        </div>
      )}

      {/* ── Header ─────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 sm:px-6 py-3 flex-shrink-0 border-b border-line">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold tracking-tight" style={{ color: "var(--fg)" }}>
            dsa<span style={{ color: "var(--acid)" }}>.</span>trace
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/compiler"
            className="font-mono text-[11px] border px-2 py-0.5 rounded-lg border-line text-dim hover:text-fg transition-colors"
            title="Open the in-browser Python compiler"
          >
            Compiler
          </Link>
          <span
            className="flex items-center gap-1.5 font-mono text-[11px] border px-2 py-0.5 rounded-lg"
            style={{
              borderColor: "var(--line)",
              color: apiOnline === null ? "var(--dim)" : apiOnline ? "var(--ok)" : "var(--bad)",
            }}
            title="API server status"
          >
            <span
              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
              style={{
                background: apiOnline === null ? "var(--dim)" : apiOnline ? "var(--ok)" : "var(--bad)",
              }}
            />
            {apiOnline === null ? "API …" : apiOnline ? "API online" : "API offline"}
          </span>
          {stats.streak > 0 && (
            <span
              className="flex items-center gap-1 font-mono text-xs border px-2 py-0.5 rounded-lg"
              style={{ borderColor: "var(--line-strong)", color: "var(--signal)" }}
            >
              <Flame size={11} />
              {stats.streak}
            </span>
          )}
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-6 sm:py-10 gap-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-3xl flex flex-col gap-5"
        >

          {/* ── Hero ───────────────────────────────────────── */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-5">
            <div className="min-w-0">
              <p className="font-mono text-xs uppercase tracking-widest mb-3" style={{ color: "var(--dim)" }}>
                $ dsa-trace --analyze
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold leading-[1.05] tracking-tight mb-2" style={{ color: "var(--fg)" }}>
                Paste a problem.
                <br />
                Watch it execute.
                <span
                  className="ml-1.5 inline-block"
                  style={{ width: "0.3em", height: "0.78em", background: "var(--acid)", borderRadius: 1, verticalAlign: "baseline" }}
                  aria-hidden="true"
                />
              </h1>
              <p className="text-sm leading-relaxed max-w-lg" style={{ color: "var(--dim)" }}>
                AI builds step-by-step dry-runs with live data structure animation, code sync, and variable tracking.
              </p>
            </div>
            <div className="hidden md:block">
              <HeroVisual />
            </div>
          </div>

          {/* ── Terminal input ─────────────────────────────── */}
          <div className="panel term-focus overflow-hidden">
            {/* Tab bar */}
            <div className="flex items-center border-b" style={{ borderColor: "var(--line)" }}>
              {/* macOS dots */}
              <div className="flex gap-1.5 px-3">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--line-strong)" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--line-strong)" }} />
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: "var(--line-strong)" }} />
              </div>
              <button
                onClick={() => setInputMode("text")}
                className="font-mono text-xs px-4 py-2 transition-colors border-r"
                style={{
                  background: inputMode === "text" ? "var(--acid)" : "transparent",
                  color: inputMode === "text" ? "var(--ink)" : "var(--dim)",
                  fontWeight: inputMode === "text" ? 700 : 400,
                  borderColor: "var(--line)",
                }}
              >
                TEXT
              </button>
              <button
                onClick={() => setInputMode("url")}
                className="flex items-center gap-1.5 font-mono text-xs px-4 py-2 transition-colors border-r"
                style={{
                  background: inputMode === "url" ? "var(--acid)" : "transparent",
                  color: inputMode === "url" ? "var(--ink)" : "var(--dim)",
                  fontWeight: inputMode === "url" ? 700 : 400,
                  borderColor: "var(--line)",
                }}
              >
                <Link2 size={10} />
                URL
              </button>
              {problemText.trim() && (
                <span className="ml-auto pr-3 font-mono text-[10px]" style={{ color: "var(--dim)" }}>
                  {problemText.length} chars
                </span>
              )}
            </div>

            {/* URL mode */}
            {inputMode === "url" && (
              <div className="p-3 flex flex-col gap-2 border-b" style={{ borderColor: "var(--line)" }}>
                <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>
                  › paste a LeetCode or HackerRank URL — AI recalls the problem from training data
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div
                    className="flex-1 flex items-center gap-2 border px-3 py-2 rounded-lg"
                    style={{ borderColor: "var(--line)", background: "var(--ink)" }}
                  >
                    <span className="font-mono text-xs" style={{ color: "var(--dim)" }}>$</span>
                    <input
                      type="url"
                      value={urlInput}
                      onChange={(e) => { setUrlInput(e.target.value); setExtractError(null); }}
                      onKeyDown={(e) => e.key === "Enter" && handleExtractUrl()}
                      placeholder="https://leetcode.com/problems/two-sum/"
                      className="flex-1 bg-transparent font-mono text-xs outline-none placeholder:text-dim"
                      style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
                      disabled={extracting}
                      autoFocus
                    />
                  </div>
                  <button
                    onClick={handleExtractUrl}
                    disabled={extracting || !urlInput.trim()}
                    className="flex items-center justify-center gap-1.5 font-mono text-xs px-4 py-2 border rounded-lg transition-colors disabled:opacity-40"
                    style={{
                      background: extracting || !urlInput.trim() ? "transparent" : "var(--acid)",
                      borderColor: extracting || !urlInput.trim() ? "var(--line)" : "var(--acid)",
                      color: extracting || !urlInput.trim() ? "var(--dim)" : "var(--ink)",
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
                  <div className="flex items-center gap-2 font-mono text-xs" style={{ color: "var(--bad)" }}>
                    <AlertCircle size={11} />
                    {extractError}
                  </div>
                )}
              </div>
            )}

            {/* Text textarea */}
            <div style={{ background: "var(--ink)" }}>
              <div className="flex">
                <div
                  className="flex-shrink-0 pt-4 pl-4 pr-2 font-mono text-sm"
                  style={{ color: "var(--acid)" }}
                >
                  ›
                </div>
                <textarea
                  ref={textareaRef}
                  value={problemText}
                  onChange={(e) => { setProblemText(e.target.value); setActiveExample(null); }}
                  onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAnalyze(); }}
                  placeholder={"paste problem here...\n\ninclude:\n  • title & description\n  • example input/output"}
                  className="flex-1 bg-transparent py-4 pr-4 font-mono text-sm resize-none outline-none leading-relaxed placeholder:text-dim"
                  style={{ color: "var(--fg)", caretColor: "var(--acid)", minHeight: 160 }}
                  rows={9}
                  disabled={loading}
                  spellCheck={false}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="px-4 py-3 flex items-center justify-between gap-3 border-t" style={{ borderColor: "var(--line)" }}>
              <span className="font-mono text-[11px]" style={{ color: "var(--dim)" }}>
                ctrl+↵ to analyze
              </span>
              <div className="flex items-center gap-2">
                {problemText.trim() && !loading && (
                  <button
                    onClick={() => { setProblemText(""); setActiveExample(null); }}
                    className="font-mono text-xs transition-colors hover:text-fg"
                    style={{ color: "var(--dim)" }}
                  >
                    clear
                  </button>
                )}
                <button
                  onClick={handleAnalyze}
                  disabled={!canAnalyze}
                  className="flex items-center gap-2 font-mono text-xs px-5 py-2.5 border rounded-lg font-bold transition-colors disabled:cursor-not-allowed"
                  style={{
                    background: canAnalyze ? "var(--acid)" : "transparent",
                    borderColor: canAnalyze ? "var(--acid)" : "var(--line)",
                    color: canAnalyze ? "var(--ink)" : loading ? "var(--fg)" : "var(--dim)",
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={12} className="animate-spin" />
                      {slowRequest ? "waking up server…" : ANALYZE_STAGES[stage]}
                      <span className="flex gap-1 ml-0.5" aria-hidden="true">
                        {ANALYZE_STAGES.map((_, k) => (
                          <span
                            key={k}
                            className="w-1 h-1 rounded-full"
                            style={{ background: k <= stage ? "var(--acid)" : "var(--line-strong)" }}
                          />
                        ))}
                      </span>
                    </>
                  ) : retrySecs > 0 ? (
                    <>RETRY IN {retrySecs}s</>
                  ) : !online ? (
                    <>OFFLINE</>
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
                className="border px-4 py-3 flex items-start gap-2 rounded-xl bg-bad/10 border-bad/40"
              >
                <AlertCircle size={13} className="flex-shrink-0 mt-0.5" style={{ color: "var(--bad)" }} />
                <div>
                  <p className="text-xs" style={{ color: "var(--bad)" }}>{error}</p>
                  <button onClick={handleAnalyze} className="text-xs mt-1 underline" style={{ color: "var(--bad)" }}>
                    try again
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ── Example chips ─────────────────────────────── */}
          <div className="panel overflow-hidden">
            <div className="px-3 sm:px-4 py-2.5 flex items-center gap-2 border-b" style={{ borderColor: "var(--line)" }}>
              <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--dim)" }}>
                ── examples
              </span>
              <span
                className="font-mono text-[10px] border px-1.5 py-px rounded"
                style={{ borderColor: "var(--line-strong)", color: "var(--dim)" }}
              >
                {filteredExamples.length}/{EXAMPLES.length}
              </span>
              <button
                onClick={loadRandom}
                className="flex items-center gap-1 font-mono text-[11px] border px-2 py-1 ml-auto rounded-lg transition-colors hover:border-line-strong"
                style={{ borderColor: "var(--line)", color: "var(--dim)" }}
                title="Load a random problem"
              >
                <Shuffle size={10} />
                RANDOM
              </button>
            </div>

            {/* Search */}
            <div className="px-3 sm:px-4 pt-3">
              <div
                className="flex items-center gap-2 border px-3 py-2 rounded-lg"
                style={{ borderColor: "var(--line)", background: "var(--ink)" }}
              >
                <Search size={13} style={{ color: "var(--dim)", flexShrink: 0 }} />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="search problems..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-dim min-w-0"
                  style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
                />
                {search && (
                  <button onClick={() => setSearch("")} aria-label="Clear search" style={{ color: "var(--dim)" }}>
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            {/* Filters — single scrollable row on small screens, wrapped on md+ */}
            <div className="flex flex-nowrap items-center gap-1.5 px-3 sm:px-4 pt-3 overflow-x-auto no-scrollbar md:flex-wrap md:overflow-x-visible">
              <span
                className="font-mono text-[10px] uppercase tracking-wider shrink-0 mr-0.5"
                style={{ color: "var(--dim)" }}
              >
                diff
              </span>
              {ALL_DIFFS.map((d) => (
                <button
                  key={d}
                  onClick={() => setFilterDiff(d)}
                  className="shrink-0 font-mono text-[11px] px-2.5 py-1 border rounded-lg transition-colors"
                  style={{
                    background: filterDiff === d ? "var(--acid)" : "transparent",
                    borderColor: filterDiff === d ? "var(--acid)" : "var(--line)",
                    color: filterDiff === d ? "var(--ink)" : "var(--dim)",
                    fontWeight: filterDiff === d ? 700 : 400,
                  }}
                >
                  {d}
                </button>
              ))}

              <span className="shrink-0 w-px h-4 mx-1.5" style={{ background: "var(--line-strong)" }} />

              <span
                className="font-mono text-[10px] uppercase tracking-wider shrink-0 mr-0.5"
                style={{ color: "var(--dim)" }}
              >
                topic
              </span>
              {ALL_TAGS.map((t) => (
                <button
                  key={t}
                  onClick={() => setFilterTag(t)}
                  className="shrink-0 font-mono text-[11px] px-2.5 py-1 border rounded-lg transition-colors"
                  style={{
                    background: filterTag === t ? "var(--acid)" : "transparent",
                    borderColor: filterTag === t ? "var(--acid)" : "var(--line)",
                    color: filterTag === t ? "var(--ink)" : "var(--dim)",
                    fontWeight: filterTag === t ? 700 : 400,
                  }}
                >
                  {t}
                </button>
              ))}
            </div>

            {/* Chips (right-edge fade hints that the row scrolls) */}
            <div className="relative">
              <div className="flex gap-2 px-3 sm:px-4 py-3 overflow-x-auto no-scrollbar">
                {filteredExamples.length === 0 ? (
                  <p className="font-mono text-xs py-3" style={{ color: "var(--dim)" }}>
                    no matches — try clearing the search or filters
                  </p>
                ) : (
                  filteredExamples.map((ex) => {
                    const isActive = activeExample === ex.name;
                    const Icon = TAG_ICON[ex.tag] ?? Layers;
                    return (
                      <button
                        key={ex.name}
                        onClick={() => loadExample(ex)}
                        className="shrink-0 flex items-center gap-2 border px-3 py-1.5 text-xs transition-colors"
                        style={{
                          background: isActive ? "var(--acid)" : "var(--elevated)",
                          borderColor: isActive ? "var(--acid)" : "var(--line)",
                          color: isActive ? "var(--ink)" : "var(--fg)",
                          borderRadius: 10,
                          fontWeight: isActive ? 700 : 500,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ background: isActive ? "var(--ink)" : DIFF_DOT[ex.difficulty] }}
                          title={ex.difficulty}
                        />
                        <Icon size={12} className="flex-shrink-0" style={{ opacity: 0.8 }} />
                        <span className="whitespace-nowrap">{ex.name}</span>
                        <span
                          className="hidden sm:inline text-[10px] font-mono"
                          style={{ color: isActive ? "var(--ink)" : "var(--dim)", opacity: isActive ? 0.7 : 1 }}
                        >
                          {ex.tag}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
              <div
                className="pointer-events-none absolute inset-y-0 right-0 w-12"
                style={{ background: "linear-gradient(to right, transparent, var(--surface))" }}
                aria-hidden="true"
              />
            </div>
          </div>

          {/* ── Stats + XP ─────────────────────────────────── */}
          <div className="panel p-4">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className="flex items-center gap-1.5 font-mono text-xs border px-2 py-1 rounded-lg"
                style={{ borderColor: "var(--line-strong)", color: "var(--fg)" }}
              >
                <Zap size={11} style={{ color: "var(--acid)" }} />
                lvl {stats.level}
              </span>
              <span
                className="flex items-center gap-1.5 font-mono text-xs border px-2 py-1 rounded-lg"
                style={{ borderColor: "var(--line)", color: "var(--dim)" }}
              >
                xp {stats.xp}
              </span>
              <span
                className="flex items-center gap-1.5 font-mono text-xs border px-2 py-1 rounded-lg"
                style={{ borderColor: "var(--line)", color: "var(--dim)" }}
              >
                <Trophy size={11} />
                solved {stats.solved}
              </span>
              <span className="ml-auto font-mono text-[11px]" style={{ color: "var(--dim)" }}>
                {xpIntoLevel}/50 xp
              </span>
            </div>

            <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: "var(--line)" }}>
              <motion.div
                className="h-full rounded-full"
                style={{ background: "var(--acid)" }}
                initial={{ width: 0 }}
                animate={{ width: `${xpPct}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              />
            </div>

            <p className="text-[11px] mt-2" style={{ color: "var(--dim)" }}>
              Analyze a problem to earn +10 xp. Every 50 xp levels you up.
            </p>
          </div>

          {/* ── Recent sessions ────────────────────────────── */}
          {history.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-2 px-1">
                <Clock size={12} style={{ color: "var(--dim)" }} />
                <span className="font-mono text-xs uppercase tracking-wider" style={{ color: "var(--dim)" }}>
                  recent sessions
                </span>
                <span
                  className="font-mono text-[10px] border px-1.5 py-px rounded"
                  style={{ borderColor: "var(--line)", color: "var(--dim)" }}
                >
                  {history.length}
                </span>
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {history.map((entry) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="panel p-3 cursor-pointer group transition-colors hover:border-line-strong"
                    onClick={() => { onResult(entry.result); setLocation("/visualize"); }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium truncate" style={{ color: "var(--fg)" }}>
                        {entry.problemTitle}
                      </p>
                      <button
                        onClick={(e) => { e.stopPropagation(); removeFromHistory(entry.id); }}
                        aria-label="Remove session"
                        className="opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity flex-shrink-0 mt-0.5"
                        style={{ color: "var(--dim)" }}
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span
                        className="font-mono text-[10px] border px-1.5 py-px rounded"
                        style={{ borderColor: "var(--line)", color: "var(--acid)" }}
                      >
                        {entry.pattern}
                      </span>
                      <span className="font-mono text-[10px]" style={{ color: "var(--dim)" }}>
                        {timeAgo(entry.timestamp)}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}

        </motion.div>
      </main>
    </div>
  );
}
