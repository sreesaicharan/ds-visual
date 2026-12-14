import { useState, useRef, useMemo, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Loader2, AlertCircle, ArrowRight, Trash2,
  Clock, Search, Shuffle, Link2, X, Zap, Trophy,
  Grid3x3, Hash, ArrowLeftRight, GitBranch, Network, Layers, Table2, TrendingUp,
  BookOpen, CalendarDays, Triangle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { analyzeProblem } from "@/lib/ai/client";
import { extractProblemFromUrl } from "@/lib/ai/extractProblem";
import type { AnalysisResult } from "@/lib/ai/types";
import { AnalysisError } from "@/lib/ai/types";
import type { HistoryEntry } from "@/hooks/useHistory";
import { computeStats } from "@/hooks/useStats";
import {
  STRIVER_QUESTIONS,
  STRIVER_STEPS,
  STRIVER_TOTAL,
  type StriverQuestionRef,
} from "@/data/striverSheet";
import { buildSheetProblemText, dailySheetQuestion } from "@/lib/sheetExamples";
import { HeroVisual } from "@/components/HeroVisual";
import { AppHeader } from "@/components/layout/AppHeader";
import { TracePanel } from "@/components/TracePanel";

export interface ExampleDef {
  name: string;
  tag: string;
  difficulty: "Easy" | "Medium" | "Hard";
  text: string;
}

export const EXAMPLES: ExampleDef[] = [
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
  { name: "Max Subarray Sum", tag: "Array", difficulty: "Medium", text: "Max Subarray Sum\n\nGiven an integer array nums, find the subarray with the largest sum and return its sum.\n\nExample:\nInput: nums = [-2,1,-3,4,-1,2,1,-5,4]\nOutput: 6" },
  { name: "Maximum Product Subarray", tag: "Array", difficulty: "Medium", text: "Maximum Product Subarray\n\nGiven an integer array nums, find a subarray that has the largest product and return that product.\n\nExample:\nInput: nums = [2,3,-2,4]\nOutput: 6" },
  { name: "Merge Intervals", tag: "Array", difficulty: "Medium", text: "Merge Intervals\n\nMerge all overlapping intervals and return the merged intervals.\n\nExample:\nInput: intervals = [[1,3],[2,6],[8,10],[15,18]]\nOutput: [[1,6],[8,10],[15,18]]" },
  { name: "Majority Element", tag: "Array", difficulty: "Easy", text: "Majority Element\n\nGiven an array nums, return the element that appears more than n/2 times.\n\nExample:\nInput: nums = [2,2,1,1,1,2,2]\nOutput: 2" },
  { name: "Next Permutation", tag: "Array", difficulty: "Medium", text: "Next Permutation\n\nRearrange nums into the lexicographically next greater permutation. If no such permutation exists, wrap to the lowest (sorted ascending).\n\nExample:\nInput: nums = [1,2,3]\nOutput: [1,3,2]" },
  { name: "Trapping Rain Water", tag: "Array", difficulty: "Hard", text: "Trapping Rain Water\n\nGiven n non-negative integers representing an elevation map, compute how much water it can trap.\n\nExample:\nInput: height = [0,1,0,2,1,0,1,3,2,1,2,1]\nOutput: 6" },
  { name: "Rotate Image", tag: "Matrix", difficulty: "Medium", text: "Rotate Image\n\nRotate the n x n matrix by 90 degrees clockwise in place.\n\nExample:\nInput: matrix = [[1,2,3],[4,5,6],[7,8,9]]\nOutput: [[7,4,1],[8,5,2],[9,6,3]]" },
  { name: "Set Matrix Zero", tag: "Matrix", difficulty: "Medium", text: "Set Matrix Zero\n\nIf an element is 0, set its entire row and column to 0.\n\nExample:\nInput: matrix = [[1,1,1],[1,0,1],[1,1,1]]\nOutput: [[1,0,1],[0,0,0],[1,0,1]]" },
  { name: "Print Matrix Spiral Order", tag: "Matrix", difficulty: "Medium", text: "Print Matrix Spiral Order\n\nGiven an m x n matrix, return all elements in spiral order.\n\nExample:\nInput: matrix = [[1,2,3],[4,5,6],[7,8,9]]\nOutput: [1,2,3,6,9,8,7,4,5]" },
  { name: "Middle Linked List", tag: "Linked List", difficulty: "Medium", text: "Middle Linked List\n\nGiven the head of a singly linked list, return the middle node. If there are two middle nodes, return the second one.\n\nExample:\nInput: head = [1,2,3,4,5]\nOutput: [3,4,5]" },
  { name: "Remove Nth Node From Endlist", tag: "Linked List", difficulty: "Medium", text: "Remove Nth Node From Endlist\n\nGiven the head of a linked list, remove the nth node from the end and return the head.\n\nExample:\nInput: head = [1,2,3,4,5], n = 2\nOutput: [1,2,3,5]" },
  { name: "Merge K Sorted List", tag: "Linked List", difficulty: "Hard", text: "Merge K Sorted List\n\nMerge k sorted linked lists into one sorted list.\n\nExample:\nInput: lists = [[1,4,5],[1,3,4],[2,6]]\nOutput: [1,1,2,3,4,4,5,6]" },
  { name: "Diameter Binary Tree", tag: "Tree", difficulty: "Medium", text: "Diameter Binary Tree\n\nReturn the length of the diameter of a binary tree (longest path between any two nodes).\n\nExample:\nInput: root = [1,2,3,4,5]\nOutput: 3" },
  { name: "Level Order Traversal", tag: "Tree", difficulty: "Medium", text: "Level Order Traversal\n\nReturn the level order traversal of a binary tree's node values, level by level.\n\nExample:\nInput: root = [3,9,20,null,null,15,7]\nOutput: [[3],[9,20],[15,7]]" },
  { name: "Balanced Binary Tree", tag: "Tree", difficulty: "Medium", text: "Balanced Binary Tree\n\nDetermine whether a binary tree is height-balanced (left/right subtree heights differ by at most 1 at every node).\n\nExample:\nInput: root = [3,9,20,null,null,15,7]\nOutput: true" },
  { name: "Course Scheduler", tag: "Graph", difficulty: "Medium", text: "Course Scheduler\n\nGiven numCourses and prerequisites, return true if it is possible to finish all courses.\n\nExample:\nInput: numCourses = 2, prerequisites = [[1,0]]\nOutput: true" },
  { name: "Dijkstra", tag: "Graph", difficulty: "Medium", text: "Dijkstra\n\nGiven a weighted directed graph with n nodes and edges [u,v,w], return the shortest distance from source 0 to every node.\n\nExample:\nInput: n = 4, edges = [[0,1,2],[0,2,5],[1,2,1],[1,3,3],[2,3,2]]\nOutput: [0,2,3,5]" },
  { name: "Largest Rectangle Histogram", tag: "Stack", difficulty: "Hard", text: "Largest Rectangle Histogram\n\nGiven heights of histogram bars, return the area of the largest rectangle in the histogram.\n\nExample:\nInput: heights = [2,1,5,6,2,3]\nOutput: 10" },
  { name: "Next Greater Element", tag: "Stack", difficulty: "Medium", text: "Next Greater Element\n\nFor each number, find the next greater element to its right; use -1 if none exists.\n\nExample:\nInput: nums = [4,5,2,25]\nOutput: [5,25,25,-1]" },
  { name: "Search Rotated Sorted Array", tag: "Binary Search", difficulty: "Medium", text: "Search Rotated Sorted Array\n\nA sorted array was rotated at an unknown pivot. Return the index of target, or -1 if absent.\n\nExample:\nInput: nums = [4,5,6,7,0,1,2], target = 0\nOutput: 4" },
  { name: "Search 2D Matrix", tag: "Binary Search", difficulty: "Medium", text: "Search 2D Matrix\n\nEach row is sorted ascending, and each row's first element is greater than the previous row's last. Return true if target exists.\n\nExample:\nInput: matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3\nOutput: true" },
  { name: "KoKo Eating Bananas", tag: "Binary Search", difficulty: "Medium", text: "KoKo Eating Bananas\n\nKoko eats one pile per hour at speed k bananas/hour (a partial hour finishes the pile). Return the minimum k to finish all piles within h hours.\n\nExample:\nInput: piles = [3,6,7,11], h = 8\nOutput: 4" },
  { name: "House Robber", tag: "Dynamic Programming", difficulty: "Medium", text: "House Robber\n\nRob houses along a street, but never two adjacent ones. Return the maximum amount you can rob.\n\nExample:\nInput: nums = [2,7,9,3,1]\nOutput: 12" },
  { name: "Longest Increasing Subsequence", tag: "Dynamic Programming", difficulty: "Medium", text: "Longest Increasing Subsequence\n\nReturn the length of the longest strictly increasing subsequence.\n\nExample:\nInput: nums = [10,9,2,5,3,7,101,18]\nOutput: 4" },
  { name: "Longest Palindromic Substring", tag: "Dynamic Programming", difficulty: "Medium", text: "Longest Palindromic Substring\n\nGiven a string s, return the longest palindromic substring.\n\nExample:\nInput: s = \"babad\"\nOutput: \"bab\"" },
  { name: "Longest Substring Without Repeating characters", tag: "HashMap", difficulty: "Medium", text: "Longest Substring Without Repeating characters\n\nFind the length of the longest substring without repeating characters.\n\nExample:\nInput: s = \"abcabcbb\"\nOutput: 3" },
  { name: "Find Kth Largest", tag: "Heap", difficulty: "Medium", text: "Find Kth Largest\n\nGiven an integer array and integer k, return the kth largest element.\n\nExample:\nInput: nums = [3,2,1,5,6,4], k = 2\nOutput: 5" },
  { name: "Top K Frequent", tag: "Heap", difficulty: "Medium", text: "Top K Frequent\n\nGiven an integer array and integer k, return the k most frequent elements (any order).\n\nExample:\nInput: nums = [1,1,1,2,2,3], k = 2\nOutput: [1,2]" },
];

const ALL_TAGS = ["All", ...Array.from(new Set(EXAMPLES.map((e) => e.tag)))];
const STEP_NO_BY_ID = new Map(STRIVER_STEPS.map((s) => [s.id, s.no]));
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
  Heap: Triangle,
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

type InputMode = "text" | "url" | "trace";

interface Props {
  onResult: (
    result: AnalysisResult,
    meta?: {
      entryId?: string;
      problemText?: string;
      approaches?: Partial<Record<"brute" | "optimal", AnalysisResult>>;
    },
  ) => void;
  history: HistoryEntry[];
  addToHistory: (result: AnalysisResult, problemText: string) => string;
  removeFromHistory: (id: string) => void;
  /** Example text seeded from the command palette / Learn page. */
  seedText?: { text: string; ts: number } | null;
}

export function AnalyzePage({ onResult, history, addToHistory, removeFromHistory, seedText }: Props) {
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
  const [bankSource, setBankSource] = useState<"curated" | "sheet">("curated");
  const [filterStep, setFilterStep] = useState<string>("All");
  const [stage, setStage] = useState(0);
  const [online, setOnline] = useState(() => navigator.onLine);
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

  const filteredSheetQuestions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return STRIVER_QUESTIONS.filter((item) => {
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.topicTitle.toLowerCase().includes(q) ||
        item.stepTitle.toLowerCase().includes(q);
      const matchDiff = filterDiff === "All" || item.difficulty === filterDiff;
      const matchStep = filterStep === "All" || item.stepId === filterStep;
      return matchSearch && matchDiff && matchStep;
    });
  }, [search, filterDiff, filterStep]);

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
      const entryId = addToHistory(result, problemText);
      onResult(result, { entryId, problemText });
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

  // Seed the TEXT tab when an example is picked elsewhere (palette / Learn).
  useEffect(() => {
    if (seedText) {
      setProblemText(seedText.text);
      setInputMode("text");
      setActiveExample(null);
    }
  }, [seedText]);

  function handleTracedResult(result: AnalysisResult, historyText: string) {
    const entryId = addToHistory(result, historyText);
    onResult(result, { entryId, problemText: historyText });
    setLocation("/visualize");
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

  /** Load a sheet question as a dynamic example (text generated on the fly). */
  async function loadSheetQuestion(q: StriverQuestionRef) {
    setActiveExample(q.title);
    setInputMode("text");
    setProblemText(buildSheetProblemText(q));
    setTimeout(() => textareaRef.current?.focus(), 80);
    try {
      const { STRIVER_JAVA_SOLUTIONS } = await import("@/data/striverJavaSolutions");
      const code = STRIVER_JAVA_SOLUTIONS[q.id];
      if (code) setProblemText(buildSheetProblemText(q, code));
    } catch {
      // Signature enrichment is best-effort; the plain text already loaded.
    }
  }

  function loadRandom() {
    if (bankSource === "sheet") {
      const pool = filteredSheetQuestions.length > 0 ? filteredSheetQuestions : STRIVER_QUESTIONS;
      void loadSheetQuestion(pool[Math.floor(Math.random() * pool.length)]);
      return;
    }
    loadExample(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)]);
  }

  function loadDaily() {
    const q = dailySheetQuestion(STRIVER_QUESTIONS);
    if (q) void loadSheetQuestion(q);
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
      <AppHeader streak={stats.streak} />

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
              <button
                onClick={() => setInputMode("trace")}
                className="font-mono text-xs px-4 py-2 transition-colors border-r"
                style={{
                  background: inputMode === "trace" ? "var(--acid)" : "transparent",
                  color: inputMode === "trace" ? "var(--ink)" : "var(--dim)",
                  fontWeight: inputMode === "trace" ? 700 : 400,
                  borderColor: "var(--line)",
                }}
              >
                TRACE
              </button>
              {problemText.trim() && inputMode === "text" && (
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

            {/* Trace mode (real execution — Python settrace / Java interpreter) */}
            {inputMode === "trace" && <TracePanel onTraced={handleTracedResult} />}

            {inputMode !== "trace" && (
            <>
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
            </>
            )}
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
                {bankSource === "sheet"
                  ? `${filteredSheetQuestions.length}/${STRIVER_TOTAL}`
                  : `${filteredExamples.length}/${EXAMPLES.length}`}
              </span>
              <div className="flex items-center gap-1 ml-1" role="tablist" aria-label="Example source">
                <button
                  role="tab"
                  aria-selected={bankSource === "curated"}
                  onClick={() => setBankSource("curated")}
                  className="flex items-center gap-1 font-mono text-[11px] border px-2 py-1 rounded-lg transition-colors"
                  style={{
                    background: bankSource === "curated" ? "var(--acid)" : "transparent",
                    borderColor: bankSource === "curated" ? "var(--acid)" : "var(--line)",
                    color: bankSource === "curated" ? "var(--ink)" : "var(--dim)",
                    fontWeight: bankSource === "curated" ? 700 : 400,
                  }}
                  title="Hand-written example bank"
                >
                  <Layers size={10} />
                  Examples
                </button>
                <button
                  role="tab"
                  aria-selected={bankSource === "sheet"}
                  onClick={() => setBankSource("sheet")}
                  className="flex items-center gap-1 font-mono text-[11px] border px-2 py-1 rounded-lg transition-colors"
                  style={{
                    background: bankSource === "sheet" ? "var(--acid)" : "transparent",
                    borderColor: bankSource === "sheet" ? "var(--acid)" : "var(--line)",
                    color: bankSource === "sheet" ? "var(--ink)" : "var(--dim)",
                    fontWeight: bankSource === "sheet" ? 700 : 400,
                  }}
                  title="All 402 Striver A2Z sheet questions — dynamically generated problem text"
                >
                  <BookOpen size={10} />
                  Striver sheet
                </button>
              </div>
              <button
                onClick={loadDaily}
                className="flex items-center gap-1 font-mono text-[11px] border px-2 py-1 ml-auto rounded-lg transition-colors hover:border-line-strong"
                style={{ borderColor: "var(--line)", color: "var(--dim)" }}
                title="Today's sheet problem (same for everyone today)"
              >
                <CalendarDays size={10} />
                DAILY
              </button>
              <button
                onClick={loadRandom}
                className="flex items-center gap-1 font-mono text-[11px] border px-2 py-1 rounded-lg transition-colors hover:border-line-strong"
                style={{ borderColor: "var(--line)", color: "var(--dim)" }}
                title={bankSource === "sheet" ? "Load a random sheet problem" : "Load a random problem"}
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
                  placeholder={bankSource === "sheet" ? "search 402 sheet problems..." : "search problems..."}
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

              {bankSource === "sheet" ? (
                <>
                  <span
                    className="font-mono text-[10px] uppercase tracking-wider shrink-0 mr-0.5"
                    style={{ color: "var(--dim)" }}
                  >
                    step
                  </span>
                  <button
                    onClick={() => setFilterStep("All")}
                    className="shrink-0 font-mono text-[11px] px-2.5 py-1 border rounded-lg transition-colors"
                    style={{
                      background: filterStep === "All" ? "var(--acid)" : "transparent",
                      borderColor: filterStep === "All" ? "var(--acid)" : "var(--line)",
                      color: filterStep === "All" ? "var(--ink)" : "var(--dim)",
                      fontWeight: filterStep === "All" ? 700 : 400,
                    }}
                  >
                    All
                  </button>
                  {STRIVER_STEPS.map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setFilterStep(s.id)}
                      title={`Step ${s.no}: ${s.title}`}
                      className="shrink-0 font-mono text-[11px] px-2.5 py-1 border rounded-lg transition-colors"
                      style={{
                        background: filterStep === s.id ? "var(--acid)" : "transparent",
                        borderColor: filterStep === s.id ? "var(--acid)" : "var(--line)",
                        color: filterStep === s.id ? "var(--ink)" : "var(--dim)",
                        fontWeight: filterStep === s.id ? 700 : 400,
                      }}
                    >
                      {s.no}
                    </button>
                  ))}
                </>
              ) : (
                <>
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
                </>
              )}
            </div>

            {bankSource === "sheet" ? (
              <div className="px-3 sm:px-4 py-3">
                {filteredSheetQuestions.length === 0 ? (
                  <p className="font-mono text-xs py-3" style={{ color: "var(--dim)" }}>
                    no matches — try clearing the search, difficulty, or step filter
                  </p>
                ) : (
                  <>
                    <div className="max-h-64 overflow-y-auto pr-1 flex flex-col gap-1">
                      {filteredSheetQuestions.slice(0, 150).map((q) => {
                        const isActive = activeExample === q.title;
                        return (
                          <button
                            key={q.id}
                            onClick={() => void loadSheetQuestion(q)}
                            className="flex items-center gap-2.5 border px-2.5 py-1.5 text-left text-xs rounded-lg transition-colors"
                            style={{
                              background: isActive ? "var(--acid)" : "var(--elevated)",
                              borderColor: isActive ? "var(--acid)" : "var(--line)",
                              color: isActive ? "var(--ink)" : "var(--fg)",
                              fontWeight: isActive ? 700 : 500,
                            }}
                          >
                            <span
                              className="font-mono text-[10px] shrink-0 w-7 text-right"
                              style={{ color: isActive ? "var(--ink)" : "var(--dim)" }}
                            >
                              {q.index + 1}
                            </span>
                            {q.difficulty ? (
                              <span
                                className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                                style={{ background: isActive ? "var(--ink)" : DIFF_DOT[q.difficulty] }}
                                title={q.difficulty}
                              />
                            ) : (
                              <span className="w-1.5 flex-shrink-0" />
                            )}
                            <span className="flex-1 min-w-0 truncate">{q.title}</span>
                            <span
                              className="hidden md:inline text-[10px] font-mono shrink-0"
                              style={{ color: isActive ? "var(--ink)" : "var(--dim)" }}
                            >
                              {q.topicTitle}
                            </span>
                            <span
                              className="text-[10px] font-mono shrink-0"
                              style={{ color: isActive ? "var(--ink)" : "var(--dim)" }}
                              title={`Step ${STEP_NO_BY_ID.get(q.stepId) ?? ""}: ${q.stepTitle}`}
                            >
                              S{STEP_NO_BY_ID.get(q.stepId) ?? "?"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {filteredSheetQuestions.length > 150 && (
                      <p className="font-mono text-[10px] mt-2" style={{ color: "var(--dim)" }}>
                        showing first 150 of {filteredSheetQuestions.length} — refine your search
                      </p>
                    )}
                    <p className="font-mono text-[10px] mt-2" style={{ color: "var(--dim)" }}>
                      click loads a generated problem statement (title + topic + our Java solution signature)
                    </p>
                  </>
                )}
              </div>
            ) : (
              <>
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
              </>
            )}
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
                    onClick={() => { onResult(entry.result, { entryId: entry.id, problemText: entry.problemText, approaches: entry.approaches }); setLocation("/visualize"); }}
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
