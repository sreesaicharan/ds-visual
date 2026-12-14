/**
 * One-click standalone HTML visualization for a sheet question.
 *
 * Builds a single self-contained .html file (plain HTML/CSS/vanilla JS,
 * no React, no network) that plays a small data-structure animation for
 * the question's topic, with the Java solution (when curated) and the
 * platform links embedded. The React page only hosts the download button,
 * so none of this bloats the app bundle at runtime.
 *
 * Note: the generated file is fully standalone, so it carries its own
 * palette literals (mirroring the app's acid/amber/blue tokens) instead
 * of reading theme variables that don't exist outside the app.
 */
import type { StriverQuestionRef } from "../data/striverSheet";
import type { AnalysisResult } from "./ai/types";
import { STRIVER_JAVA_SOLUTIONS } from "../data/striverJavaSolutions";
import { STRIVER_LINKS } from "../data/striverLinks";

export type VisualKind =
  | "array"
  | "binary-search"
  | "sorting"
  | "linked-list"
  | "graph"
  | "tree"
  | "stack"
  | "heap"
  | "trie";

const KIND_LABEL: Record<VisualKind, string> = {
  array: "Array scan",
  "binary-search": "Binary search",
  sorting: "Bubble sort",
  "linked-list": "Linked list traversal",
  graph: "Graph BFS wave",
  tree: "Tree traversal",
  stack: "Stack operations",
  heap: "Heap build",
  trie: "Trie inserts",
};

export function detectVisualKind(q: StriverQuestionRef): VisualKind {
  const text = `${q.stepTitle} ${q.topicTitle} ${q.title}`.toLowerCase();
  if (q.stepId === "step-17" || text.includes("trie")) return "trie";
  if (q.stepId === "step-15" || /\b(graph|dijkstra|bfs|dfs|course schedule|islands?|flood|rotten|bipartite|topo)\b/.test(text)) return "graph";
  if (q.stepId === "step-13" || q.stepId === "step-14" || /\b(tree|bst|traversal|diameter|ancestor)\b/.test(text)) return "tree";
  if (q.stepId === "step-11" || text.includes("heap")) return "heap";
  if (q.stepId === "step-6" || text.includes("linked list") || /\bll\b/.test(text)) return "linked-list";
  if (q.stepId === "step-9" || /\b(stack|queue|parenthes|infix|postfix|prefix)\b/.test(text)) return "stack";
  if (q.stepId === "step-4" || text.includes("binary search")) return "binary-search";
  if (q.stepId === "step-2" || text.includes("sort")) return "sorting";
  return "array";
}

type CellState = "" | "visit" | "active" | "found" | "lo" | "hi" | "mid";
interface Cell {
  v: number;
  s: CellState;
}

interface Frame {
  label: string;
  cells?: Cell[];
  active?: number;
  count?: number;
  lit?: number[];
  stack?: string[];
  top?: boolean;
  words?: string[];
  word?: number;
  prefix?: number;
}

function arrayScanFrames(): Frame[] {
  const vals = [7, 2, 11, 15, 9, 4];
  return vals.map((_, i) => ({
    label: i === 0 ? "start scan" : "next element",
    cells: vals.map((v, j) => ({ v, s: j < i ? "visit" : j === i ? "active" : "" })),
  }));
}

function binarySearchFrames(): Frame[] {
  const arr = [2, 5, 8, 12, 16, 23, 38];
  const target = 16;
  const frames: Frame[] = [];
  let lo = 0;
  let hi = arr.length - 1;
  // eslint-disable-next-line no-constant-condition
  while (true) {
    const mid = Math.floor((lo + hi) / 2);
    frames.push({
      label: arr[mid] === target ? "found" : arr[mid] < target ? "go right" : "go left",
      cells: arr.map((v, i) => ({
        v,
        s: i === mid ? "mid" : i === lo ? "lo" : i === hi ? "hi" : i < lo || i > hi ? "visit" : "",
      })),
    });
    if (arr[mid] === target) break;
    if (arr[mid] < target) lo = mid + 1;
    else hi = mid - 1;
  }
  return frames;
}

function sortingFrames(): Frame[] {
  const arr = [5, 2, 9, 1, 7];
  const frames: Frame[] = [
    { label: "start", cells: arr.map((v) => ({ v, s: "" as CellState })) },
  ];
  for (let i = 0; i < arr.length; i++) {
    for (let j = 0; j < arr.length - 1 - i; j++) {
      frames.push({
        label: "compare",
        cells: arr.map((v, k) => ({ v, s: k === j || k === j + 1 ? "active" : k > arr.length - 1 - i ? "found" : "" })),
      });
      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        frames.push({
          label: "swap",
          cells: arr.map((v, k) => ({ v, s: k === j || k === j + 1 ? "found" : k > arr.length - 1 - i ? "visit" : "" })),
        });
      }
    }
  }
  return frames;
}

function listFrames(): Frame[] {
  const count = 6;
  return Array.from({ length: count }, (_, i) => ({
    label: i === 0 ? "head" : "follow next",
    count,
    active: i,
  }));
}

function graphFrames(): Frame[] {
  return [
    { label: "source", lit: [0] },
    { label: "neighbours", lit: [0, 1, 2] },
    { label: "expand", lit: [0, 1, 2, 3, 4, 5] },
  ];
}

function treeFrames(): Frame[] {
  const order = [3, 1, 4, 0, 5, 2, 6]; // inorder indices into level-order layout
  const frames: Frame[] = [{ label: "inorder", lit: [] }];
  const lit: number[] = [];
  for (const idx of order) {
    lit.push(idx);
    frames.push({ label: "visit", lit: [...lit] });
  }
  return frames;
}

function stackFrames(): Frame[] {
  const ops: Array<{ op: "push" | "pop"; v?: string }> = [
    { op: "push", v: "A" },
    { op: "push", v: "B" },
    { op: "push", v: "C" },
    { op: "pop" },
    { op: "push", v: "D" },
    { op: "pop" },
    { op: "pop" },
  ];
  const items: string[] = [];
  return ops.map((o) => {
    if (o.op === "push" && o.v) items.push(o.v);
    else items.pop();
    return { label: o.op === "push" ? "push " + (o.v ?? "") : "pop", stack: [...items], top: true };
  });
}

function heapFrames(): Frame[] {
  const arr = [3, 9, 2, 1, 4, 6];
  const frames: Frame[] = [{ label: "build max-heap", cells: arr.map((v) => ({ v, s: "" as CellState })) }];
  const heapify = (n: number, i: number) => {
    let largest = i;
    const l = 2 * i + 1;
    const r = 2 * i + 2;
    if (l < n && arr[l] > arr[largest]) largest = l;
    if (r < n && arr[r] > arr[largest]) largest = r;
    if (largest !== i) {
      [arr[i], arr[largest]] = [arr[largest], arr[i]];
      frames.push({
        label: "sift down",
        cells: arr.map((v, k) => ({ v, s: k === i || k === largest ? "active" : "visit" })),
      });
      heapify(n, largest);
    }
  };
  for (let i = Math.floor(arr.length / 2) - 1; i >= 0; i--) heapify(arr.length, i);
  frames.push({ label: "heap ready", cells: arr.map((v) => ({ v, s: "found" as CellState })) });
  return frames;
}

function trieFrames(): Frame[] {
  const words = ["cat", "car", "card", "dog"];
  const frames: Frame[] = [];
  words.forEach((word, wi) => {
    for (let p = 1; p <= word.length; p++) {
      frames.push({ label: "insert " + word, words: words.slice(0, wi + 1), word: wi, prefix: p });
    }
  });
  return frames;
}

function buildFrames(kind: VisualKind): Frame[] {
  switch (kind) {
    case "binary-search":
      return binarySearchFrames();
    case "sorting":
      return sortingFrames();
    case "linked-list":
      return listFrames();
    case "graph":
      return graphFrames();
    case "tree":
      return treeFrames();
    case "stack":
      return stackFrames();
    case "heap":
      return heapFrames();
    case "trie":
      return trieFrames();
    default:
      return arrayScanFrames();
  }
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Fixed node layouts (percent coordinates) for graph/tree renderers.
const GRAPH_NODES = [
  { x: 50, y: 18 },
  { x: 14, y: 40 },
  { x: 86, y: 40 },
  { x: 24, y: 80 },
  { x: 76, y: 80 },
  { x: 50, y: 88 },
];
const GRAPH_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [0, 5], [1, 3], [2, 4], [1, 5], [2, 5], [3, 5], [4, 5],
];
const TREE_POS = [
  { x: 50, y: 14 },
  { x: 28, y: 38 },
  { x: 72, y: 38 },
  { x: 14, y: 64 },
  { x: 36, y: 64 },
  { x: 64, y: 64 },
  { x: 86, y: 64 },
];
const TREE_EDGES: Array<[number, number]> = [
  [0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6],
];

const STANDALONE_JS = `
var FRAMES = __FRAMES__;
var KIND = __KIND__;
var GNODES = __GNODES__;
var GEDGES = __GEDGES__;
var TNODES = __TNODES__;
var TEDGES = __TEDGES__;
var idx = 0, playing = false, timer = null;
var stage = document.getElementById('stage');
var labelEl = document.getElementById('flabel');
var barEl = document.getElementById('pbar');
var playBtn = document.getElementById('playBtn');
function el(tag, cls, parent) { var d = document.createElement(tag); if (cls) d.className = cls; if (parent) parent.appendChild(d); return d; }
function renderCells(frame) {
  stage.innerHTML = '';
  var row = el('div', 'cells', stage);
  (frame.cells || []).forEach(function (c) {
    var cell = el('div', 'cell cell-' + (c.s || 'todo'), row);
    cell.textContent = c.v;
  });
}
function renderList(frame) {
  stage.innerHTML = '';
  var row = el('div', 'listrow', stage);
  for (var i = 0; i < frame.count; i++) {
    if (i > 0) { var link = el('div', 'link' + (i <= frame.active ? ' link-on' : ''), row); link.textContent = '\\\\u203a'; }
    var node = el('div', 'node' + (i === frame.active ? ' node-active' : i < frame.active ? ' node-visited' : ''), row);
    var dot = el('span', 'dot', node);
  }
}
function svgEdges(nodes, edges, lit, litColor) {
  var parts = [];
  edges.forEach(function (e) {
    var a = nodes[e[0]], b = nodes[e[1]];
    var on = lit.indexOf(e[0]) >= 0 && lit.indexOf(e[1]) >= 0;
    parts.push('<line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '" stroke="' + (on ? litColor : '#2a2a2e') + '" stroke-width="' + (on ? '0.9' : '0.5') + '" stroke-linecap="round"/>');
  });
  return parts.join('');
}
function renderGraph(frame) {
  var lit = frame.lit || [];
  var nodesHtml = GNODES.map(function (n, i) {
    var on = lit.indexOf(i) >= 0;
    var tier = i === 0 ? 'tier0' : lit.length > 2 ? 'tier2' : (i <= 2 ? 'tier1' : '');
    var cls = 'gnode ' + (on ? 'on ' + tier : '');
    return '<div class="' + cls + '" style="left:' + n.x + '%;top:' + n.y + '%"><span class="gdot"></span></div>';
  }).join('');
  stage.innerHTML = '<svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + svgEdges(GNODES, GEDGES, lit, '#f0416a') + '</svg>' + nodesHtml;
}
function renderTree(frame) {
  var lit = frame.lit || [];
  var nodesHtml = TNODES.map(function (n, i) {
    var on = lit.indexOf(i) >= 0;
    var tier = i === 0 ? 'tier0' : i <= 2 ? 'tier1' : 'tier2';
    var cls = 'gnode ' + (on ? 'on ' + tier : '');
    return '<div class="' + cls + '" style="left:' + n.x + '%;top:' + n.y + '%"><span class="gdot"></span></div>';
  }).join('');
  stage.innerHTML = '<svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">' + svgEdges(TNODES, TEDGES, lit, '#60a5fa') + '</svg>' + nodesHtml;
}
function renderStack(frame) {
  stage.innerHTML = '';
  var col = el('div', 'stackcol', stage);
  var items = frame.stack || [];
  for (var i = items.length - 1; i >= 0; i--) {
    var box = el('div', 'stackbox' + (i === items.length - 1 ? ' stack-top' : ''), col);
    box.textContent = items[i];
  }
  if (!items.length) { var empty = el('div', 'empty-note', col); empty.textContent = 'empty'; }
}
function renderTrie(frame) {
  stage.innerHTML = '';
  var wrap = el('div', 'words', stage);
  (frame.words || []).forEach(function (w, wi) {
    var row = el('div', 'word' + (wi === frame.word ? ' word-active' : ''), wrap);
    for (var i = 0; i < w.length; i++) {
      var ch = el('span', 'ch' + (wi === frame.word && i < frame.prefix ? ' ch-on' : ''), row);
      ch.textContent = w[i];
    }
  });
}
function render() {
  var frame = FRAMES[idx];
  if (KIND === 'graph') renderGraph(frame);
  else if (KIND === 'tree') renderTree(frame);
  else if (KIND === 'linked-list') renderList(frame);
  else if (KIND === 'stack') renderStack(frame);
  else if (KIND === 'trie') renderTrie(frame);
  else renderCells(frame);
  labelEl.textContent = frame.label || '';
  barEl.style.width = FRAMES.length > 1 ? ((idx / (FRAMES.length - 1)) * 100) + '%' : '100%';
}
function stepTo(i) { idx = Math.max(0, Math.min(FRAMES.length - 1, i)); render(); }
function togglePlay() {
  playing = !playing;
  playBtn.textContent = playing ? 'Pause' : 'Play';
  if (playing) {
    timer = window.setInterval(function () {
      if (idx >= FRAMES.length - 1) { togglePlay(); return; }
      stepTo(idx + 1);
    }, 850);
  } else if (timer) { window.clearInterval(timer); timer = null; }
}
document.getElementById('prevBtn').addEventListener('click', function () { stepTo(idx - 1); });
document.getElementById('nextBtn').addEventListener('click', function () { stepTo(idx + 1); });
playBtn.addEventListener('click', togglePlay);
render();
`;

const STANDALONE_CSS = `
:root{--ink:#0a0a0b;--surface:#131315;--line:#26262a;--fg:#fafaf7;--dim:#8a8a93;--acid:#f0416a;--acid-text:#0a0a0b;--signal:#fbbf24;--brute:#60a5fa}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--fg);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.wrap{max-width:760px;margin:0 auto;padding:32px 20px 48px}
.kicker{font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--acid)}
h1{font-size:28px;margin:8px 0 6px;letter-spacing:-.02em}
.sub{color:var(--dim);font-size:12px;margin-bottom:18px}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:20px}
#stage{position:relative;height:210px;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cells{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}
.cell{width:52px;height:52px;display:flex;align-items:center;justify-content:center;font-size:18px;font-weight:800;border-radius:12px;border:1.5px solid #2e2e33;background:#1b1b1f;color:var(--dim);transition:all .3s}
.cell-visit{border-color:var(--signal);color:var(--signal);background:rgba(251,191,36,.12)}
.cell-active{background:var(--acid);border-color:var(--acid);color:var(--acid-text);transform:scale(1.12)}
.cell-found{background:var(--acid);border-color:var(--acid);color:var(--acid-text);transform:scale(1.08)}
.cell-lo{border-color:var(--signal);color:var(--signal)}
.cell-hi{border-color:var(--brute);color:var(--brute)}
.cell-mid{background:var(--acid);border-color:var(--acid);color:var(--acid-text);transform:scale(1.12)}
.listrow{display:flex;align-items:center}
.link{color:#3a3a40;font-size:22px;line-height:1;margin:0 -2px}
.link-on{color:var(--brute)}
.node{width:46px;height:46px;border-radius:999px;border:2px solid #333338;background:#1b1b1f;display:flex;align-items:center;justify-content:center;transition:all .3s}
.node .dot{width:11px;height:11px;border-radius:999px;background:var(--dim)}
.node-visited{border-color:var(--brute);background:rgba(96,165,250,.18)}
.node-visited .dot{background:var(--brute)}
.node-active{border-color:var(--acid);background:var(--acid);transform:scale(1.15)}
.node-active .dot{background:var(--acid-text)}
.edges{position:absolute;inset:0;width:100%;height:100%}
.gnode{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:999px;border:2px solid #333338;background:#1b1b1f;display:flex;align-items:center;justify-content:center;transition:all .35s}
.gnode .gdot{width:9px;height:9px;border-radius:999px;background:var(--dim)}
.gnode.on.tier0{background:var(--acid);border-color:var(--acid)}
.gnode.on.tier0 .gdot{background:var(--acid-text)}
.gnode.on.tier1{border-color:var(--brute);background:rgba(96,165,250,.25)}
.gnode.on.tier1 .gdot{background:var(--brute)}
.gnode.on.tier2{border-color:var(--signal);background:rgba(251,191,36,.18)}
.gnode.on.tier2 .gdot{background:var(--signal)}
.stackcol{display:flex;flex-direction:column-reverse;gap:8px;align-items:center;justify-content:flex-end;height:100%}
.stackbox{width:150px;height:40px;border:1.5px solid #333338;background:#1b1b1f;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;color:var(--dim)}
.stack-top{border-color:var(--acid);background:rgba(240,65,106,.14);color:var(--acid);transform:scale(1.05)}
.empty-note{color:var(--dim);font-size:12px}
.words{display:flex;flex-direction:column;gap:10px;align-items:center}
.word{display:flex;gap:6px;padding:8px 12px;border-radius:10px;border:1px solid transparent}
.word-active{border-color:var(--acid)}
.ch{width:34px;height:34px;border-radius:9px;border:1.5px solid #333338;background:#1b1b1f;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--dim);transition:all .25s}
.ch-on{border-color:var(--acid);background:var(--acid);color:var(--acid-text)}
.controls{display:flex;align-items:center;gap:10px;margin-top:14px}
.controls button{background:var(--acid);color:var(--acid-text);border:0;border-radius:9px;padding:8px 16px;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer}
.controls button.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
#flabel{margin-left:auto;font-size:12px;color:var(--dim)}
.pbar-track{height:5px;border-radius:99px;background:#26262a;margin-top:14px;overflow:hidden}
#pbar{height:100%;background:var(--acid);border-radius:99px;transition:width .35s}
.links{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
.links a{font-size:11px;font-weight:700;text-decoration:none;color:var(--fg);border:1px solid var(--line);border-radius:9px;padding:7px 12px;background:var(--surface)}
.links a:hover{border-color:var(--acid)}
pre.code{background:#0d0d0f;border:1px solid var(--line);border-radius:12px;padding:16px;overflow:auto;font-size:12px;line-height:1.6;color:#d8f7b0;max-height:420px}
h2{font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:var(--dim);margin:26px 0 10px}
.note{font-size:12px;color:var(--dim);line-height:1.6}
`;

export function buildQuestionHtml(question: StriverQuestionRef): { filename: string; html: string } {
  const kind = detectVisualKind(question);
  const frames = buildFrames(kind);
  const javaCode = STRIVER_JAVA_SOLUTIONS[question.id];
  const links = STRIVER_LINKS[question.id] ?? [];
  const githubUrl = `https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet/blob/main/${question.repoPath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;

  const js = STANDALONE_JS.replace("__FRAMES__", JSON.stringify(frames))
    .replace("__KIND__", JSON.stringify(kind))
    .replace("__GNODES__", JSON.stringify(GRAPH_NODES))
    .replace("__GEDGES__", JSON.stringify(GRAPH_EDGES))
    .replace("__TNODES__", JSON.stringify(TREE_POS))
    .replace("__TEDGES__", JSON.stringify(TREE_EDGES));

  const linksHtml = links
    .map(
      (l) =>
        `<a href="${escapeHtml(l.url)}" target="_blank" rel="noreferrer">${escapeHtml(l.label)}</a>`,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(question.title)} — ${escapeHtml(KIND_LABEL[kind])}</title>
<style>${STANDALONE_CSS}</style>
</head>
<body>
<div class="wrap">
  <div class="kicker">dsa.trace · ${escapeHtml(question.stepTitle)} · ${escapeHtml(question.topicTitle)}</div>
  <h1>${escapeHtml(question.title)}</h1>
  <div class="sub">${escapeHtml(KIND_LABEL[kind])} — generated visualization · ${question.difficulty ? escapeHtml(question.difficulty) + " · " : ""}Striver A2Z #${question.index + 1}</div>
  <div class="panel">
    <div id="stage"></div>
    <div class="pbar-track"><div id="pbar"></div></div>
    <div class="controls">
      <button id="prevBtn" class="ghost" type="button">Prev</button>
      <button id="playBtn" type="button">Play</button>
      <button id="nextBtn" class="ghost" type="button">Next</button>
      <span id="flabel"></span>
    </div>
  </div>
  <div class="links">${linksHtml}<a href="${escapeHtml(githubUrl)}" target="_blank" rel="noreferrer">Reference C++ (GitHub)</a></div>
  <h2>Java solution</h2>
  ${
    javaCode
      ? `<pre class="code">${escapeHtml(javaCode)}</pre>`
      : `<p class="note">A curated Java solution for this problem is not included yet — open the reference C++ solution on GitHub (linked above) for the same algorithm.</p>`
  }
  <p class="note" style="margin-top:20px">Generated by dsa-trace · Striver A2Z sheet · question ${question.index + 1} of 402. This file works offline — just open it in any browser.</p>
</div>
<script>${js}</script>
</body>
</html>`;

  return { filename: `${question.id}.html`, html };
}

/** Generate the standalone visualization and trigger a browser download. */
export function downloadQuestionHtml(question: StriverQuestionRef): void {
  const { filename, html } = buildQuestionHtml(question);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ── Result-driven standalone player (from the Visualizer export button) ──
 * Embeds the actual AnalysisResult (AI dry-run or real trace) so the
 * downloaded file replays this exact testcase anywhere, offline. */

const RESULT_CSS = `
:root{--ink:#0a0a0b;--surface:#131315;--line:#26262a;--fg:#fafaf7;--dim:#8a8a93;--acid:#f0416a;--acid-text:#0a0a0b;--signal:#fbbf24;--ok:#34d399;--brute:#60a5fa}
*{box-sizing:border-box}
body{margin:0;background:var(--ink);color:var(--fg);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.wrap{max-width:1020px;margin:0 auto;padding:28px 18px 44px}
.kicker{font-size:10px;letter-spacing:.3em;text-transform:uppercase;color:var(--acid)}
h1{font-size:26px;margin:8px 0 6px;letter-spacing:-.02em}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 18px}
.chip{font-size:11px;border:1px solid var(--line);border-radius:999px;padding:4px 10px;color:var(--dim)}
.chip b{color:var(--fg)}
.grid{display:grid;gap:14px}
@media(min-width:880px){.grid{grid-template-columns:1.25fr .85fr}}
.panel{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:18px}
#stage{display:flex;flex-direction:column;gap:18px;min-height:230px;justify-content:center}
.ds-label{font-size:10px;letter-spacing:.25em;text-transform:uppercase;color:var(--dim);margin-bottom:7px}
.cells{display:flex;gap:6px;flex-wrap:wrap}
.cellwrap{display:flex;flex-direction:column;align-items:center;gap:3px}
.ptr{font-size:11px;font-weight:800;color:var(--signal);height:14px;line-height:14px}
.cell{min-width:44px;height:44px;padding:0 8px;display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:800;border-radius:10px;border:1.5px solid #333338;background:#1b1b1f;color:var(--dim);transition:all .25s}
.cell-on{background:var(--acid);border-color:var(--acid);color:var(--acid-text);transform:scale(1.1)}
.hchips{display:flex;gap:8px;flex-wrap:wrap}
.hchip{border:1.5px solid #333338;background:#1b1b1f;border-radius:10px;padding:8px 12px;font-size:13px;font-weight:700;color:var(--dim);transition:all .25s}
.hchip .arr{color:var(--dim);margin:0 4px}
.hchip-on{border-color:var(--acid);background:rgba(240,65,106,.16);color:var(--fg)}
.emptybox{border:1.5px dashed #333338;border-radius:10px;padding:10px 16px;color:var(--dim);font-size:13px;display:inline-block}
.lnrow{display:flex;align-items:center;flex-wrap:wrap}
.lnarrow{color:var(--brute);font-size:18px;margin:0 -1px}
.lnode{min-width:42px;height:42px;padding:0 8px;border-radius:999px;border:1.5px solid #333338;background:#1b1b1f;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;color:var(--dim)}
.lnode-on{border-color:var(--acid);background:var(--acid);color:var(--acid-text)}
.lptr{font-size:10px;font-weight:800;color:var(--signal);height:13px;text-align:center}
.treewrap,.graphwrap{position:relative;height:190px}
.edges{position:absolute;inset:0;width:100%;height:100%}
.tnode{position:absolute;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:999px;border:2px solid #333338;background:#1b1b1f;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:var(--dim);transition:all .25s}
.tnode-on{border-color:var(--acid);background:var(--acid);color:var(--acid-text)}
.tnode-visited{border-color:var(--ok);color:var(--ok)}
.mrow{display:flex;gap:5px}
.mcell{width:40px;height:40px;border-radius:9px;border:1.5px solid #2c2c31;background:#17171a;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:var(--dim)}
.mcell-visited{border-color:var(--ok);background:rgba(52,211,153,.14);color:var(--ok)}
.mcell-on{background:var(--acid);border-color:var(--acid);color:var(--acid-text)}
.stackcol{display:flex;flex-direction:column-reverse;gap:6px;align-items:center}
.stackbox{width:180px;height:36px;border:1.5px solid #333338;background:#1b1b1f;border-radius:9px;display:flex;align-items:center;justify-content:center;font-weight:800;color:var(--dim)}
.stack-top{border-color:var(--acid);background:rgba(240,65,106,.16);color:var(--fg)}
.qrow{display:flex;gap:6px;align-items:flex-start}
.vchips{display:flex;gap:8px;flex-wrap:wrap}
.vchip{border:1.5px solid #333338;background:#1b1b1f;border-radius:999px;padding:6px 12px;font-size:12px;color:var(--dim)}
.vchip b{color:var(--fg)}
.vchip-on{border-color:var(--acid);background:rgba(240,65,106,.14)}
.vchip-on b{color:var(--acid)}
.frames{display:flex;flex-direction:column;gap:3px;font-size:11px}
.frame-row{display:flex;gap:8px;align-items:baseline;color:var(--dim)}
.frame-row b{color:var(--acid)}
#caption{font-size:14px;line-height:1.55;min-height:44px;margin-top:14px}
.controls{display:flex;align-items:center;gap:10px;margin-top:10px}
.controls button{background:var(--acid);color:var(--acid-text);border:0;border-radius:9px;padding:8px 16px;font-family:inherit;font-size:12px;font-weight:800;cursor:pointer}
.controls button.ghost{background:transparent;color:var(--fg);border:1px solid var(--line)}
#counter{margin-left:auto;font-size:12px;color:var(--dim)}
.pbar-track{height:6px;border-radius:99px;background:#26262a;margin-top:12px;overflow:hidden;cursor:pointer}
#pbar{height:100%;background:var(--acid);border-radius:99px;transition:width .3s}
.tabs{display:flex;gap:6px;margin-bottom:10px}
.tabs button{background:transparent;color:var(--dim);border:1px solid var(--line);border-radius:8px;padding:5px 12px;font-family:inherit;font-size:11px;font-weight:800;cursor:pointer}
.tabs button.on{background:var(--acid);color:var(--acid-text);border-color:var(--acid)}
#codeBox{background:#0d0d0f;border:1px solid var(--line);border-radius:12px;padding:12px 0;overflow:auto;height:340px;font-size:12.5px;line-height:1.65}
.cline{display:flex;min-width:max-content}
.cline .ln{width:38px;flex-shrink:0;text-align:right;padding-right:12px;color:#55555e;user-select:none}
.cline .lc{padding-right:16px;white-space:pre;color:#d6d6da}
.cline-active{background:rgba(240,65,106,.14);box-shadow:inset 2px 0 0 var(--acid)}
.cline-active .lc{color:#fff}
.cline-active .ln{color:var(--acid)}
.nostructures{text-align:center;color:var(--dim);font-size:12px;padding:40px 0}
.note{font-size:11px;color:var(--dim);margin-top:16px;line-height:1.6}
`;

const RESULT_JS = `
var RESULT = __RESULT_JSON__;
var META = __META_JSON__;
var idx = 0, playing = false, timer = null, lang = 'python';
var stage = document.getElementById('stage');
var captionEl = document.getElementById('caption');
var counterEl = document.getElementById('counter');
var pbarEl = document.getElementById('pbar');
var codeBox = document.getElementById('codeBox');
var playBtn = document.getElementById('playBtn');
function el(tag, cls, parent, text) {
  var d = document.createElement(tag);
  if (cls) d.className = cls;
  if (text != null) d.textContent = text;
  if (parent) parent.appendChild(d);
  return d;
}
function fmt(v) { return v === null || v === undefined ? 'null' : String(v); }
function dsLabel(parent, name, extra) {
  var l = el('div', 'ds-label', parent, (name || '').toUpperCase() + (extra ? ' \\u00b7 ' + extra : ''));
  return l;
}
function renderArrays(state) {
  var iVar = (state.variables || []).find(function (v) { return v.name === 'i'; });
  var iIdx = iVar && typeof iVar.value === 'number' ? iVar.value : -1;
  (state.arrays || []).forEach(function (arr, arrIdx) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, arr.name);
    var row = el('div', 'cells', wrap);
    arr.cells.forEach(function (cell, i) {
      var cw = el('div', 'cellwrap', row);
      var ptrs = (arr.pointers || []).filter(function (p) { return p.index === i; });
      var pspan = el('div', 'ptr', cw, ptrs.map(function (p) { return p.name; }).join(' '));
      var on = cell.highlighted || (arrIdx === 0 && i === iIdx);
      var box = el('div', 'cell' + (on ? ' cell-on' : ''), cw, fmt(cell.value));
      if (cell.color) { box.style.borderColor = cell.color; if (cell.highlighted) box.style.background = cell.color; }
    });
  });
}
function renderHashmaps(state) {
  (state.hashmaps || []).forEach(function (hm) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, hm.name, hm.entries.length ? '' : '(empty)');
    if (!hm.entries.length) { el('div', 'emptybox', wrap, '{ }'); return; }
    var row = el('div', 'hchips', wrap);
    hm.entries.forEach(function (e) {
      var chip = el('div', 'hchip' + (e.highlighted ? ' hchip-on' : ''), row);
      el('span', null, chip, fmt(e.key));
      el('span', 'arr', chip, '\\u2192');
      el('span', null, chip, fmt(e.value));
    });
  });
}
function renderLinkedLists(state) {
  (state.linkedLists || []).forEach(function (ll) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, ll.name);
    var row = el('div', 'lnrow', wrap);
    ll.nodes.forEach(function (node, i) {
      if (i > 0) el('div', 'lnarrow', row, '\\u203a');
      var cw = el('div', 'cellwrap', row);
      (ll.pointers || []).filter(function (p) { return p.nodeId === node.id; }).forEach(function (p) {
        el('div', 'lptr', cw, p.name);
      });
      el('div', 'lnode' + (node.highlighted ? ' lnode-on' : ''), cw, fmt(node.value));
    });
  });
}
function renderTrees(state) {
  (state.trees || []).forEach(function (tr) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, tr.name);
    var byId = {};
    tr.nodes.forEach(function (n) { byId[n.id] = n; });
    var visited = tr.visitedNodes || [];
    var order = [], depth = {};
    function walk(id, d) {
      var n = byId[id];
      if (!n) return;
      depth[id] = d;
      (n.children || []).forEach(function (c) { walk(c, d + 1); });
      order.push(id);
    }
    if (tr.root && byId[tr.root]) walk(tr.root, 0);
    tr.nodes.forEach(function (n) { if (!(n.id in depth)) { depth[n.id] = 0; order.push(n.id); } });
    var maxDepth = Math.max.apply(null, Object.keys(depth).map(function (k) { return depth[k]; }).concat([0]));
    var pos = {};
    order.forEach(function (id, i) {
      pos[id] = { x: order.length === 1 ? 50 : 8 + (i * 84) / Math.max(1, order.length - 1), y: maxDepth === 0 ? 50 : 14 + (depth[id] * 72) / maxDepth };
    });
    var box = el('div', 'treewrap', wrap);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'edges'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    tr.nodes.forEach(function (n) {
      (n.children || []).forEach(function (c) {
        if (!pos[c] || !pos[n.id]) return;
        var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', pos[n.id].x); line.setAttribute('y1', pos[n.id].y);
        line.setAttribute('x2', pos[c].x); line.setAttribute('y2', pos[c].y);
        var on = n.highlighted || (byId[c] && byId[c].highlighted);
        line.setAttribute('stroke', on ? '#f0416a' : '#2a2a2e');
        line.setAttribute('stroke-width', on ? '0.9' : '0.5');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('vector-effect', 'non-scaling-stroke');
        svg.appendChild(line);
      });
    });
    box.appendChild(svg);
    tr.nodes.forEach(function (n) {
      var cls = 'tnode' + (n.highlighted ? ' tnode-on' : visited.indexOf(n.id) >= 0 ? ' tnode-visited' : '');
      var d = el('div', cls, box, fmt(n.value));
      d.style.left = pos[n.id].x + '%'; d.style.top = pos[n.id].y + '%';
    });
  });
}
function renderGraphs(state) {
  (state.graphs || []).forEach(function (gr) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, gr.name);
    var box = el('div', 'graphwrap', wrap);
    var nodes = gr.nodes || [];
    var pos = {};
    nodes.forEach(function (n, i) {
      var ang = (-90 + (360 * i) / Math.max(1, nodes.length)) * Math.PI / 180;
      pos[n.id] = { x: 50 + 36 * Math.cos(ang), y: 48 + 34 * Math.sin(ang) };
    });
    var visited = gr.visitedNodes || [];
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'edges'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none');
    (gr.edges || []).forEach(function (e) {
      if (!pos[e.from] || !pos[e.to]) return;
      var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', pos[e.from].x); line.setAttribute('y1', pos[e.from].y);
      line.setAttribute('x2', pos[e.to].x); line.setAttribute('y2', pos[e.to].y);
      var on = e.highlighted;
      line.setAttribute('stroke', on ? '#f0416a' : '#2a2a2e');
      line.setAttribute('stroke-width', on ? '0.9' : '0.5');
      line.setAttribute('stroke-linecap', 'round');
      line.setAttribute('vector-effect', 'non-scaling-stroke');
      svg.appendChild(line);
    });
    box.appendChild(svg);
    nodes.forEach(function (n) {
      var cls = 'tnode' + (n.highlighted ? ' tnode-on' : visited.indexOf(n.id) >= 0 ? ' tnode-visited' : '');
      var d = el('div', cls, box, fmt(n.value));
      d.style.left = pos[n.id].x + '%'; d.style.top = pos[n.id].y + '%';
    });
  });
}
function renderMatrices(state) {
  (state.matrices || []).forEach(function (mx) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, mx.name);
    (mx.cells || []).forEach(function (rowCells) {
      var row = el('div', 'mrow', wrap);
      row.style.marginBottom = '5px';
      rowCells.forEach(function (c) {
        var cls = 'mcell' + (c.highlighted ? ' mcell-on' : c.visited ? ' mcell-visited' : '');
        el('div', cls, row, fmt(c.value));
      });
    });
  });
}
function renderStacksQueues(state) {
  (state.stacks || []).forEach(function (st) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, st.name, st.lastAction || '');
    var col = el('div', 'stackcol', wrap);
    (st.items || []).forEach(function (it, i) {
      var top = i === st.items.length - 1;
      el('div', 'stackbox' + (top || it.highlighted ? ' stack-top' : ''), col, fmt(it.value));
    });
    if (!(st.items || []).length) el('div', 'emptybox', col, 'empty');
  });
  (state.queues || []).forEach(function (qu) {
    var wrap = el('div', null, stage);
    dsLabel(wrap, qu.name, qu.lastAction || '');
    var row = el('div', 'qrow', wrap);
    (qu.items || []).forEach(function (it) {
      el('div', 'stackbox' + (it.highlighted ? ' stack-top' : ''), row, fmt(it.value));
    });
    if (!(qu.items || []).length) el('div', 'emptybox', row, 'empty');
  });
}
function renderVariables(state) {
  var vars = state.variables || [];
  if (!vars.length) return;
  var wrap = el('div', null, stage);
  dsLabel(wrap, 'variables');
  var row = el('div', 'vchips', wrap);
  vars.forEach(function (v) {
    var chip = el('div', 'vchip' + (v.changed ? ' vchip-on' : ''), row);
    el('b', null, chip, v.name);
    chip.appendChild(document.createTextNode(' = ' + fmt(v.value)));
  });
}
function renderCallStack(state) {
  var frames = state.callStack || [];
  if (frames.length < 2) return;
  var wrap = el('div', null, stage);
  dsLabel(wrap, 'call stack');
  var list = el('div', 'frames', wrap);
  frames.slice().reverse().forEach(function (f, ri) {
    var row = el('div', 'frame-row', list);
    el('b', null, row, String(frames.length - ri) + ' ' + f.fn + ':' + f.line);
    el('span', null, row, (f.locals || []).map(function (l) { return l.name + '=' + fmt(l.value); }).join('  '));
  });
}
function activeCode() {
  if (lang === 'java' && RESULT.javaCode) return RESULT.javaCode;
  if (lang === 'cpp' && RESULT.cppCode) return RESULT.cppCode;
  return RESULT.code || '';
}
function renderCode(step) {
  codeBox.innerHTML = '';
  var code = activeCode();
  var lines = code.split('\\n');
  var start = lang === 'python' ? step.codeLineStart : 0;
  var end = lang === 'python' ? step.codeLineEnd : 0;
  var activeEl = null;
  lines.forEach(function (line, i) {
    var n = i + 1;
    var isActive = lang === 'python' && n >= start && n <= end && n > 0;
    var row = el('div', 'cline' + (isActive ? ' cline-active' : ''), codeBox);
    el('span', 'ln', row, String(n));
    el('span', 'lc', row, line || ' ');
    if (isActive) activeEl = row;
  });
  if (activeEl) codeBox.scrollTop = Math.max(0, activeEl.offsetTop - codeBox.clientHeight / 2);
}
function render() {
  var step = RESULT.dryRun[idx];
  var state = step.state || {};
  stage.innerHTML = '';
  var anyDs = ['arrays','hashmaps','linkedLists','trees','graphs','matrices','stacks','queues'].some(function (k) { return (state[k] || []).length > 0; });
  renderArrays(state);
  renderHashmaps(state);
  renderLinkedLists(state);
  renderTrees(state);
  renderGraphs(state);
  renderMatrices(state);
  renderStacksQueues(state);
  if (!anyDs) el('div', 'nostructures', stage, 'no data structures this step');
  renderVariables(state);
  renderCallStack(state);
  captionEl.textContent = step.description || '';
  counterEl.textContent = (idx + 1) + ' / ' + RESULT.dryRun.length;
  pbarEl.style.width = RESULT.dryRun.length > 1 ? (idx / (RESULT.dryRun.length - 1)) * 100 + '%' : '100%';
  renderCode(step);
}
function stepTo(i) {
  idx = Math.max(0, Math.min(RESULT.dryRun.length - 1, i));
  render();
}
function togglePlay() {
  playing = !playing;
  playBtn.textContent = playing ? 'Pause' : 'Play';
  if (playing) {
    timer = window.setInterval(function () {
      if (idx >= RESULT.dryRun.length - 1) { togglePlay(); return; }
      stepTo(idx + 1);
    }, 1100);
  } else if (timer) { window.clearInterval(timer); timer = null; }
}
document.getElementById('prevBtn').addEventListener('click', function () { stepTo(idx - 1); });
document.getElementById('nextBtn').addEventListener('click', function () { stepTo(idx + 1); });
playBtn.addEventListener('click', togglePlay);
document.getElementById('ptrack').addEventListener('click', function (e) {
  var r = e.currentTarget.getBoundingClientRect();
  var ratio = (e.clientX - r.left) / r.width;
  stepTo(Math.round(ratio * (RESULT.dryRun.length - 1)));
});
document.querySelectorAll('.tabs button').forEach(function (b) {
  b.addEventListener('click', function () {
    lang = b.getAttribute('data-lang');
    document.querySelectorAll('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
    render();
  });
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'ArrowRight') stepTo(idx + 1);
  else if (e.key === 'ArrowLeft') stepTo(idx - 1);
  else if (e.key === ' ') { e.preventDefault(); togglePlay(); }
});
render();
`;

export function buildResultHtml(
  result: AnalysisResult,
  meta?: { title?: string },
): { filename: string; html: string } {
  const title = meta?.title?.trim() || result.pattern || "Dry run";
  const slug =
    title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "dry-run";
  const resultJson = JSON.stringify(result).replace(/</g, "\\u003c");
  const metaJson = JSON.stringify({
    title,
    hasJava: Boolean(result.javaCode?.trim()),
    hasCpp: Boolean(result.cppCode?.trim()),
  }).replace(/</g, "\\u003c");

  const js = RESULT_JS.replace("__RESULT_JSON__", resultJson).replace("__META_JSON__", metaJson);
  const tabBtn = (langId: string, label: string, on: boolean) =>
    `<button type="button" data-lang="${langId}" class="${on ? "on" : ""}">${label}</button>`;
  const tabs = [
    tabBtn("python", "PY", true),
    result.javaCode?.trim() ? tabBtn("java", "JV", false) : "",
    result.cppCode?.trim() ? tabBtn("cpp", "C+", false) : "",
  ].join("");

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1"/>
<title>${escapeHtml(title)} — dsa-trace HTML visual</title>
<style>${RESULT_CSS}</style>
</head>
<body>
<div class="wrap">
  <div class="kicker">dsa-trace · exported visualization</div>
  <h1>${escapeHtml(title)}</h1>
  <div class="chips">
    <span class="chip">pattern <b>${escapeHtml(result.pattern || "—")}</b></span>
    <span class="chip">time <b>${escapeHtml(result.complexity?.time || "—")}</b></span>
    <span class="chip">space <b>${escapeHtml(result.complexity?.space || "—")}</b></span>
    <span class="chip">${result.dryRun.length} steps</span>
  </div>
  <div class="grid">
    <div class="panel">
      <div id="stage"></div>
      <div id="caption"></div>
      <div class="pbar-track" id="ptrack"><div id="pbar"></div></div>
      <div class="controls">
        <button id="prevBtn" class="ghost" type="button">Prev</button>
        <button id="playBtn" type="button">Play</button>
        <button id="nextBtn" class="ghost" type="button">Next</button>
        <span id="counter"></span>
      </div>
    </div>
    <div class="panel">
      <div class="tabs">${tabs}</div>
      <div id="codeBox"></div>
    </div>
  </div>
  <p class="note">Generated by dsa-trace with the full dry-run embedded — this single file replays the exact testcase offline. Open it in any browser; arrow keys step, space plays/pauses, click the progress bar to seek.</p>
</div>
<script>${js}</script>
</body>
</html>`;
  return { filename: `${slug}.html`, html };
}

/** Generate the standalone replay of the current result and download it. */
export function downloadResultHtml(result: AnalysisResult, meta?: { title?: string }): void {
  const { filename, html } = buildResultHtml(result, meta);
  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
