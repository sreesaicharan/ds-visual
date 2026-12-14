#!/usr/bin/env node
/**
 * Builds per-question platform links (LeetCode / GeeksforGeeks / YouTube /
 * TUF article / Coding Ninjas) for the Striver sheet in Learn.
 *
 * Sources (downloaded locally, not committed):
 *   1. Abhinav-143x/strivers-a2z-dsa-sheet-complete problems_fixed.json
 *      https://raw.githubusercontent.com/Abhinav-143x/strivers-a2z-dsa-sheet-complete/master/problems_fixed.json
 *   2. dsa.shootingspeed.com/striver-a2z HTML (per-platform anchors per row)
 *
 * Matching: exact normalized-title, then fuzzy token containment/Jaccard
 * (stopword-stripped, stemmed, synonym-expanded, plus LeetCode-slug aliases).
 * Remaining well-known problems get a curated LeetCode slug override;
 * anything still unmatched falls back to a platform search URL so the icon
 * always lands on a real results page.
 *
 * Usage:
 *   node scripts/gen-striver-links.mjs <problems_fixed.json> <shooting.html> <out-ts>
 *     (sheet data is read from artifacts/dsa-visualizer/src/data/striverSheet.ts)
 */
import { readFileSync, writeFileSync } from "node:fs";

const [abhinavPath, shootingPath, outPath] = process.argv.slice(2);
if (!abhinavPath || !shootingPath || !outPath) {
  console.error("usage: node gen-striver-links.mjs <problems_fixed.json> <shooting.html> <out-ts>");
  process.exit(1);
}

const sheetRaw = readFileSync("artifacts/dsa-visualizer/src/data/striverSheet.ts", "utf8");
const sheetMatch = sheetRaw.match(/STRIVER_STEPS: StriverStep\[\] = (\[[\s\S]*?\n\]);/);
const steps = JSON.parse(sheetMatch[1]);
const ours = [];
for (const s of steps) for (const t of s.topics) for (const q of t.questions) ours.push({ ...q, stepNo: s.no });

const abhinav = JSON.parse(readFileSync(abhinavPath, "utf8"));
const html = readFileSync(shootingPath, "utf8");
const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'");

const shooting = [];
const rowRe = /<tr id="q-([^"]+)"([\s\S]*?)<\/tr>/g;
let rm;
while ((rm = rowRe.exec(html)) !== null) {
  const row = rm[2];
  const titleM = row.match(/data-problem-title="([^"]+)"/);
  if (!titleM) continue;
  const entry = { name: decode(titleM[1]) };
  for (const hm of row.matchAll(/href="([^"]+)"/g)) {
    const h = decode(hm[1]);
    if (/youtube\.com|youtu\.be/.test(h)) entry.youtube = h;
    else if (/leetcode\.com/.test(h)) entry.leetcode = h;
    else if (/geeksforgeeks\.org/.test(h)) entry.gfg = h;
    else if (/codingninjas\.com/.test(h)) entry.cn = h;
  }
  shooting.push(entry);
}

const STOP = new Set(["in", "of", "the", "a", "an", "to", "from", "with", "by", "for", "and", "or", "on", "at"]);
const EXPAND = {
  ll: ["linked", "list"],
  dll: ["doubly", "linked", "list"],
  bst: ["binary", "search", "tree"],
  arr: ["array"],
  elem: ["element"],
  subarr: ["subarray"],
  seq: ["sequence"],
  paranthesis: ["parentheses"],
  parenthesis: ["parentheses"],
  "2sum": ["two", "sum"],
  "3sum": ["three", "sum"],
  "4sum": ["four", "sum"],
  num: ["number"],
  nums: ["numbers"],
  str: ["string"],
  int: ["integer"],
  kth: ["kth", "k"],
  max: ["max", "maximum"],
  maximum: ["max", "maximum"],
  occureng: ["occurring"],
  occurings: ["occurring"],
  sum2: ["sum", "2"],
  sum3: ["sum", "3"],
};
const stem = (w) => (w.length > 3 && w.endsWith("s") ? w.slice(0, -1) : w);
function tokenSet(s) {
  const raw = s
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/\(([^)]*)\)/g, " $1 ")
    .replace(/[^a-z0-9]+/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const out = new Set();
  for (const w of raw) {
    if (STOP.has(w)) continue;
    if (EXPAND[w]) for (const x of EXPAND[w]) out.add(stem(x));
    else out.add(stem(w));
  }
  return out;
}
function score(aTitle, bTitle) {
  const A = tokenSet(aTitle), B = tokenSet(bTitle);
  if (!A.size || !B.size) return { jaccard: 0, containment: 0 };
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return {
    jaccard: inter / (A.size + B.size - inter),
    containment: inter / Math.min(A.size, B.size),
  };
}

const pool = [];
function pushEntry(e) {
  pool.push(e);
  if (e.leetcode) {
    const slugM = e.leetcode.match(/leetcode\.com\/problems\/([^/]+)/);
    if (slugM) {
      pool.push({
        name: slugM[1].replace(/-/g, " "),
        leetcode: e.leetcode, youtube: e.youtube, gfg: e.gfg, article: e.article, cn: e.cn,
      });
    }
  }
}
for (const p of abhinav) {
  const e = { name: p.problem_name };
  if (p.leetcode && p.leetcode.startsWith("http")) e.leetcode = p.leetcode;
  if (p.youtube && p.youtube.startsWith("http")) e.youtube = p.youtube;
  if (p.article && p.article.startsWith("http")) e.article = p.article;
  pushEntry(e);
}
for (const s of shooting) pushEntry(s);

const normKey = (s) => [...tokenSet(s)].sort().join(" ");
const byNorm = new Map();
for (const e of pool) {
  const k = normKey(e.name);
  if (!byNorm.has(k)) byNorm.set(k, []);
  byNorm.get(k).push(e);
}

function mergeEntries(entries) {
  const out = {};
  for (const e of entries) {
    if (e.leetcode && !out.leetcode) out.leetcode = e.leetcode;
    if (e.gfg && !out.gfg) out.gfg = e.gfg;
    if (e.youtube && !out.youtube) out.youtube = e.youtube;
    if (e.article && !out.article) out.article = e.article;
    if (e.cn && !out.cn) out.cn = e.cn;
  }
  return out;
}

// Well-known LeetCode slugs for problems whose sheet title differs enough
// that fuzzy matching misses them.
const LC_SLUGS = {
  "s1-reverse_int": "reverse-integer",
  "s2-merge_sort": "sort-an-array",
  "s2-quick_sort": "sort-an-array",
  "s3-max_subarray_sum_index": "maximum-subarray",
  "s4-find_sqrt_of_n": "sqrtx",
  "s7-combination_sum2": "combination-sum-ii",
  "s7-generate_parenthesis": "generate-parentheses",
  "s10-maxpoints": "max-points-on-a-line",
  "s11-find_kth_largest": "kth-largest-element-in-an-array",
  "s12-can_jump": "jump-game",
  "s13-least_common_ancestor": "lowest-common-ancestor-of-a-binary-tree",
  "s15-course_scheduler": "course-schedule",
  "s15-course_scheduler2": "course-schedule-ii",
  "s15-no_enclaves": "number-of-enclaves",
  "s15-no_province": "number-of-provinces",
  "s15-alien_dict": "alien-dictionary",
  "s15-find_eventual_safestate": "find-eventual-safe-states",
  "s15-accounts_merged": "accounts-merge",
  "s16-house_robber2": "house-robber-ii",
  "s16-coin_change2": "coin-change-ii",
  "s16-cherry_pickup": "cherry-pickup",
  "s12-min_num_coins": "coin-change",
  "s15-no_of_islands_2": "number-of-islands-ii",
  "s16-unique_path2": "unique-paths-ii",
  "s15-city_smallest_neighbour_at_threshold":
    "find-the-city-with-the-smallest-number-of-neighbors-at-a-threshold-distance",
  "s17-maximize_xor_of_2_nums": "maximum-xor-of-two-numbers-in-an-array",
  "s13-iterative_postorder": "binary-tree-postorder-traversal",
  "s13-iterative_postorder_1_stack": "binary-tree-postorder-traversal",
};

// Problems whose canonical home is GeeksforGeeks (search page beats a wrong
// guessed slug; XOR-subarray and Dijkstra have no stable LeetCode slug).
const FORCE_GFG_SEARCH = new Set([
  "s3-sub_array_xor_k",
  "s3-sub_array_xor_k_optimal",
  "s15-dijkstra",
  "s16-01knapsack",
]);

const LABELS = {
  leetcode: "LeetCode",
  gfg: "GeeksforGeeks",
  youtube: "YouTube",
  article: "Striver article",
  cn: "Coding Ninjas",
};
const ORDER = ["leetcode", "gfg", "youtube", "article", "cn"];

const links = {};
const stats = { exact: 0, fuzzy: 0, slug: 0, search: 0 };
const searchFallback = [];

for (const q of ours) {
  let merged = null;
  const key = normKey(q.title);
  if (byNorm.has(key)) {
    merged = mergeEntries(byNorm.get(key));
    stats.exact++;
  } else {
    let best = null;
    for (const e of pool) {
      const sc = score(q.title, e.name);
      const combined = Math.max(sc.jaccard, sc.containment >= 0.99 ? 0.75 : 0);
      if (!best || combined > best.v) best = { v: combined, e, sc };
    }
    if (best && (best.sc.containment >= 0.99 || best.sc.jaccard >= 0.5)) {
      merged = mergeEntries(byNorm.get(normKey(best.e.name)) ?? [best.e]);
      stats.fuzzy++;
    }
  }
  if (!merged || !(merged.leetcode || merged.gfg || merged.youtube || merged.article || merged.cn)) {
    merged = {};
  }
  if (!merged.leetcode && LC_SLUGS[q.id]) {
    merged.leetcode = `https://leetcode.com/problems/${LC_SLUGS[q.id]}/`;
    stats.slug++;
  }
  if (!(merged.leetcode || merged.gfg || merged.youtube || merged.article || merged.cn)) {
    // Last resort: platform search page for this exact title (always resolves).
    const query = encodeURIComponent(q.title);
    if (q.stepNo === 1 || q.stepNo === 8 || FORCE_GFG_SEARCH.has(q.id)) {
      merged.gfg = `https://www.geeksforgeeks.org/search/?q=${query}`;
    } else {
      merged.leetcode = `https://leetcode.com/problems/?search=${query}`;
    }
    stats.search++;
    searchFallback.push(q.id);
  }
  const arr = ORDER.filter((k) => merged[k]).map((k) => ({
    platform: k,
    url: merged[k],
    label: LABELS[k],
  }));
  if (arr.length) links[q.id] = arr;
}

const counts = {};
for (const arr of Object.values(links)) for (const l of arr) counts[l.platform] = (counts[l.platform] || 0) + 1;
console.log("match stats:", stats);
console.log("platform coverage:", counts, "questions with links:", Object.keys(links).length, "/", ours.length);
console.log("search fallbacks:", searchFallback.length, searchFallback.slice(0, 40).join(", "));

const ts = `/**
 * Per-question platform links for the Striver sheet (LeetCode / GeeksforGeeks /
 * YouTube / Striver article / Coding Ninjas), keyed by generated question id.
 * GENERATED by scripts/gen-striver-links.mjs — do not edit by hand.
 */
export type PlatformId = "leetcode" | "gfg" | "youtube" | "article" | "cn";

export interface PlatformLink {
  platform: PlatformId;
  url: string;
  label: string;
}

export const STRIVER_LINKS: Record<string, PlatformLink[]> = ${JSON.stringify(links, null, 2)};
`;
writeFileSync(outPath, ts);
console.log("wrote", outPath);
