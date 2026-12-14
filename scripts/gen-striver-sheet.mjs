#!/usr/bin/env node
/**
 * Generates the Striver A2Z sheet data used by the Learn page from a clone
 * of https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet
 *
 * Usage:
 *   git clone --depth 1 https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet <dir>
 *   node scripts/gen-striver-sheet.mjs <cloned-dir> artifacts/dsa-visualizer/src/data
 *
 * Outputs:
 *   striverSheet.ts          step/topic/question metadata (titles, repo paths)
 *   striverCppSolutions.ts   question id -> reference C++ solution (main() stripped)
 *
 * Titles are humanized from file slugs with an override table for cryptic names.
 */
import { readdirSync, readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const srcDir = process.argv[2];
const outDir = process.argv[3];
if (!srcDir || !outDir) {
  console.error("usage: node gen-striver-sheet.mjs <cloned-repo-dir> <out-data-dir>");
  process.exit(1);
}

const SKIP_FILES = new Set(["tempCodeRunnerFile", "hi"]);
const ACRONYMS = {
  ll: "LL", dll: "DLL", bst: "BST", dp: "DP", bfs: "BFS", dfs: "DFS",
  gcd: "GCD", lca: "LCA", kmp: "KMP", mcm: "MCM", lis: "LIS", xor: "XOR",
  stl: "STL", sqrt: "Sqrt", lcm: "LCM", oops: "OOPs",
};
const WORDS = {
  arr: "Array", elem: "Element", subarr: "Subarray", nums: "Nums", num: "Number",
  str: "String", paranthesis: "Parenthesis", paranthisis: "Parentheses",
  seive: "Sieve", cos: "Cos", ceil: "Ceil", ciel: "Ceil",
  amstrong: "Armstrong", boundry: "Boundary", balons: "Balloons", ballons: "Balloons",
  traingle: "Triangle", flatening: "Flattening", desirialize: "Deserialize",
  longes: "Longest", recusive: "Recursive", operater: "Operator",
  occurences: "Occurrences", environ: "Envelopes",
};
const TITLE_OVERRIDES = {
  "01knapsack": "0/1 Knapsack",
  "01_matrix": "01 Matrix",
  amstrong: "Armstrong Number",
  boundry_traversal: "Boundary Traversal",
  burst_ballons: "Burst Balloons",
  check_arr_isheap: "Check if Array is Heap",
  divide_integer_without_operater: "Divide Two Integers",
  flatening_of_LL: "Flattening of Linked List",
  ko_ko_eating_banana: "Koko Eating Bananas",
  kosarju_algo: "Kosaraju's Algorithm",
  longes_common_subsequence: "Longest Common Subsequence",
  longes_word_with_all_prefixes: "Longest Word With All Prefixes",
  maxPoints: "Maximum Points on a Line",
  pattern_subsequencecopy: "Pattern Subsequence (Copy)",
  pascals_traingle: "Pascal's Triangle",
  prime_factorization_seive_way: "Prime Factorization (Sieve Way)",
  recusive_implement_stoi: "Recursive Implement atoi",
  revcover_bst: "Reverse Cover BST Traversal",
  search_2d_matrix: "Search in 2D Matrix",
  search_2d_matrix2: "Search in 2D Matrix II",
  serialize_desirialize_binary_tree: "Serialize & Deserialize Binary Tree",
  split_array_largestSum: "Split Array Largest Sum",
  word_ladder: "Word Ladder",
  word_ladder2: "Word Ladder II",
  intro_ll: "Intro: Linked List",
  intro_dll: "Intro: Doubly Linked List",
  complete_stl: "Complete STL",
  mindist: "Minimum Distance",
  bs_recursion: "Binary Search (Recursive)",
  "01_matrix": "01 Matrix",
};

function humanize(slug) {
  if (TITLE_OVERRIDES[slug]) return TITLE_OVERRIDES[slug];
  return slug
    .split("_")
    .filter(Boolean)
    .map((w) => {
      const lower = w.toLowerCase();
      if (ACRONYMS[lower]) return ACRONYMS[lower];
      if (WORDS[lower]) return WORDS[lower];
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ")
    .replace(/\b2d\b/gi, "2D")
    .replace(/\bIi\b/g, "II")
    .replace(/\b1st\b/gi, "1st");
}

function naturalCompare(a, b) {
  const ca = a.match(/(\d+|\D+)/g) ?? [];
  const cb = b.match(/(\d+|\D+)/g) ?? [];
  for (let i = 0; i < Math.min(ca.length, cb.length); i++) {
    const na = Number(ca[i]);
    const nb = Number(cb[i]);
    if (!Number.isNaN(na) && !Number.isNaN(nb)) {
      if (na !== nb) return na - nb;
    } else if (ca[i] !== cb[i]) {
      return ca[i].localeCompare(cb[i]);
    }
  }
  return ca.length - cb.length;
}

function cleanCpp(raw) {
  let text = raw
    .split("\n")
    .filter((l) => !/^\s*#include/.test(l) && !/^\s*using\s+namespace/.test(l))
    .join("\n");
  const mainIdx = text.search(/\n\s*int\s+main\s*\(/);
  if (mainIdx > 0) text = text.slice(0, mainIdx);
  return text.trim();
}

function difficultyOf(topicTitle) {
  const t = topicTitle.toLowerCase();
  if (t.includes("hard")) return "Hard";
  if (t.includes("medium")) return "Medium";
  if (t.includes("easy")) return "Easy";
  return undefined;
}

const stepDirs = readdirSync(srcDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && /^Step\s*\d+/i.test(d.name))
  .sort((a, b) => naturalCompare(a.name, b.name));

const steps = [];
const cppSolutions = {};
const usedIds = new Set();
let total = 0;

for (const stepDir of stepDirs) {
  const stepMatch = stepDir.name.match(/^Step\s*(\d+)\s*(.*)$/i);
  const no = Number(stepMatch[1]);
  let stepTitle = stepMatch[2].trim() || `Step ${no}`;
  stepTitle = stepTitle.charAt(0).toUpperCase() + stepTitle.slice(1);
  const stepId = `step-${no}`;
  const stepPath = join(srcDir, stepDir.name);

  const topicDirs = readdirSync(stepPath, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .sort((a, b) => naturalCompare(a.name, b.name));

  const topics = [];
  const rootFiles = readdirSync(stepPath).filter((f) => f.endsWith(".cpp"));
  const topicGroups = [
    ...topicDirs.map((d) => ({ name: d.name, path: join(stepPath, d.name) })),
    ...(rootFiles.length ? [{ name: "Problems", path: stepPath, filesOnly: rootFiles }] : []),
  ];

  for (const group of topicGroups) {
    const topicTitleRaw = group.name
      .replace(/^(lec|lecture)\s*\d+\s*[.:-]?\s*/i, "")
      .replace(/^\d+\s*[.)]\s*/, "")
      .trim();
    const topicTitle = topicTitleRaw.charAt(0).toUpperCase() + topicTitleRaw.slice(1);
    const topicId = `${stepId}-${topicTitleRaw.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    const files = (group.filesOnly ?? readdirSync(group.path).filter((f) => f.endsWith(".cpp")))
      .sort(naturalCompare);
    const questions = [];
    for (const file of files) {
      const base = file.replace(/\.cpp$/i, "");
      if (SKIP_FILES.has(base)) continue;
      const slug = base.toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-|-$/g, "");
      let id = `s${no}-${slug}`;
      let suffix = 2;
      while (usedIds.has(id)) id = `s${no}-${slug}-${suffix++}`;
      usedIds.add(id);
      const repoPath = relative(srcDir, join(group.path, file)).split(sep).join("/");
      const difficulty = difficultyOf(topicTitleRaw);
      questions.push({
        id,
        title: humanize(base),
        difficulty,
        repoPath,
      });
      const cpp = cleanCpp(readFileSync(join(group.path, file), "utf8"));
      if (cpp) cppSolutions[id] = cpp;
      total++;
    }
    if (questions.length) topics.push({ id: topicId, title: topicTitle, questions });
  }
  if (topics.length) steps.push({ id: stepId, no, title: stepTitle, topics });
}

mkdirSync(outDir, { recursive: true });

const sheetTs = `/**
 * Striver's A2Z DSA Sheet — step/topic/question metadata.
 * GENERATED by scripts/gen-striver-sheet.mjs from
 * https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet (do not edit by hand;
 * re-run the generator after updating the source clone).
 */
export interface StriverQuestion {
  id: string;
  title: string;
  difficulty?: "Easy" | "Medium" | "Hard";
  /** Path of the reference C++ solution in the upstream GitHub repo. */
  repoPath: string;
}

export interface StriverTopic {
  id: string;
  title: string;
  questions: StriverQuestion[];
}

export interface StriverStep {
  id: string;
  no: number;
  title: string;
  topics: StriverTopic[];
}

export const STRIVER_STEPS: StriverStep[] = ${JSON.stringify(steps, null, 2)};

export interface StriverQuestionRef extends StriverQuestion {
  stepId: string;
  stepTitle: string;
  topicId: string;
  topicTitle: string;
  index: number;
}

/** Flat question list in sheet order (index is 0-based global position). */
export const STRIVER_QUESTIONS: StriverQuestionRef[] = STRIVER_STEPS.flatMap((step) =>
  step.topics.flatMap((topic) =>
    topic.questions.map((q) => ({
      ...q,
      stepId: step.id,
      stepTitle: step.title,
      topicId: topic.id,
      topicTitle: topic.title,
      index: 0,
    })),
  ),
);
STRIVER_QUESTIONS.forEach((q, i) => {
  q.index = i;
});

export const STRIVER_TOTAL = STRIVER_QUESTIONS.length;

export function findStriverQuestion(id: string): StriverQuestionRef | undefined {
  return STRIVER_QUESTIONS.find((q) => q.id === id);
}
`;
writeFileSync(join(outDir, "striverSheet.ts"), sheetTs);

const cppTs = `/**
 * Reference C++ solutions from the Striver A2Z sheet repo
 * (main() drivers stripped). GENERATED by scripts/gen-striver-sheet.mjs.
 */
export const STRIVER_CPP_SOLUTIONS: Record<string, string> = ${JSON.stringify(cppSolutions, null, 2)};
`;
writeFileSync(join(outDir, "striverCppSolutions.ts"), cppTs);

console.log(`steps=${steps.length} questions=${total} cppSolutions=${Object.keys(cppSolutions).length}`);
console.log(`wrote ${join(outDir, "striverSheet.ts")}`);
console.log(`wrote ${join(outDir, "striverCppSolutions.ts")}`);
