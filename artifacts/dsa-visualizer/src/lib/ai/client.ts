import { z } from "zod";
import { AnalysisError, type AnalysisResult } from "./types";
export const API_BASE_URL = import.meta.env.VITE_API_URL || "";

// ── Helpers that accept ANY value and never throw ──────────────────────────
const anyStr = z.any().transform((v) => (v == null ? "" : String(v)));
const anyNum = z.any().transform((v) => (v == null ? 0 : Number(v)));
const anyBool = z.any().transform((v) => {
  if (v == null || v === false || v === 0 || v === "false" || v === "0") return false;
  return true;
});
const anyStrArr = z.any().transform((v) =>
  Array.isArray(v) ? v.map((x: unknown) => (x == null ? "" : String(x))) : [],
);

const cellSchema = z.object({
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const pointerSchema = z.object({
  name: anyStr,
  index: anyNum,
  color: z.any().transform((v) => (typeof v === "string" && v ? v : "var(--brute)")),
});

const arrayStateSchema = z.object({
  name: anyStr,
  cells: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(cellSchema)),
  pointers: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(pointerSchema)),
});

const hashMapEntrySchema = z.object({
  key: anyStr,
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const hashMapStateSchema = z.object({
  name: anyStr,
  entries: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(hashMapEntrySchema)),
});

const variableSchema = z.object({
  name: anyStr,
  value: z.any().transform((v) => (v ?? null) as string | number | boolean | null),
  changed: anyBool,
});

const linkedListNodeSchema = z.object({
  id: anyStr,
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const linkedListPointerSchema = z.object({
  name: anyStr,
  nodeId: anyStr,
  color: z.any().transform((v) => (typeof v === "string" && v ? v : "var(--brute)")),
});

const linkedListStateSchema = z.object({
  name: anyStr,
  nodes: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(linkedListNodeSchema)),
  pointers: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(linkedListPointerSchema)),
  isDoubly: z.any().transform((v) => Boolean(v)).optional(),
});

const treeNodeSchema = z.object({
  id: anyStr,
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
  children: z.any().transform((v) => (Array.isArray(v) ? v.map((x: unknown) => String(x ?? "")) : [])),
});

const treeStateSchema = z.object({
  name: anyStr,
  nodes: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(treeNodeSchema)),
  root: anyStr,
  visitedNodes: z.any().transform((v) => (Array.isArray(v) ? v.map((x: unknown) => String(x ?? "")) : [])),
});

const graphNodeSchema = z.object({
  id: anyStr,
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const graphEdgeSchema = z.object({
  from: anyStr,
  to: anyStr,
  highlighted: anyBool,
  directed: anyBool,
  weight: z.any().transform((v) => (v != null ? String(v) : undefined)).optional(),
});

const graphStateSchema = z.object({
  name: anyStr,
  nodes: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(graphNodeSchema)),
  edges: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(graphEdgeSchema)),
  visitedNodes: z.any().transform((v) => (Array.isArray(v) ? v.map((x: unknown) => String(x ?? "")) : [])),
  directed: z.any().transform((v) => Boolean(v)).optional(),
});

const matrixCellSchema = z.object({
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
  visited: z.any().transform((v) => Boolean(v)).optional(),
});

const matrixPointerSchema = z.object({
  name: anyStr,
  row: anyNum,
  col: anyNum,
  color: z.any().transform((v) => (typeof v === "string" && v ? v : "var(--mark)")),
});

const matrixStateSchema = z.object({
  name: anyStr,
  cells: z.any().transform((v) =>
    Array.isArray(v) ? v.map((row: unknown) => (Array.isArray(row) ? row : [])) : [],
  ).pipe(z.array(z.any().transform((row: unknown) => (Array.isArray(row) ? row : [])).pipe(z.array(matrixCellSchema)))),
  pointers: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(matrixPointerSchema)),
});

const stackItemSchema = z.object({
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const stackStateSchema = z.object({
  name: anyStr,
  items: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(stackItemSchema)),
  lastAction: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const queueItemSchema = z.object({
  value: anyStr,
  highlighted: anyBool,
  color: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const queueStateSchema = z.object({
  name: anyStr,
  items: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(queueItemSchema)),
  lastAction: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const stepStateSchema = z.object({
  arrays: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(arrayStateSchema)),
  hashmaps: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(hashMapStateSchema)),
  linkedLists: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(linkedListStateSchema)),
  trees: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(treeStateSchema)),
  graphs: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(graphStateSchema)),
  matrices: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(matrixStateSchema)),
  stacks: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(stackStateSchema)),
  queues: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(queueStateSchema)),
  variables: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(variableSchema)),
});

const dryRunStepSchema = z.object({
  stepNumber: anyNum,
  description: anyStr,
  codeLineStart: anyNum,
  codeLineEnd: anyNum,
  state: z.any().transform((v) => (v && typeof v === "object" ? v : {})).pipe(stepStateSchema),
});

const complexitySchema = z.object({
  time: anyStr,
  space: anyStr,
  explanation: anyStr,
  // Phase 8 (optional — absent in older cached results)
  timeWhy: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
  spaceWhy: z.any().transform((v) => (typeof v === "string" ? v : undefined)).optional(),
});

const analysisResultSchema = z.object({
  pattern: anyStr,
  patternExplanation: anyStr,
  intuition: anyStr,
  complexity: z.any().transform((v) => (v && typeof v === "object" ? v : {})).pipe(complexitySchema),
  keyInsights: anyStrArr,
  commonMistakes: anyStrArr,
  edgeCases: anyStrArr,
  memoryHook: anyStr,
  code: anyStr,
  javaCode: anyStr,
  cppCode: anyStr,
  similarProblems: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(
    z.array(z.object({
      title: anyStr,
      pattern: anyStr,
      difficulty: anyStr,
      why: anyStr,
    }))
  ),
  dryRun: z.any().transform((v) => (Array.isArray(v) ? v : [])).pipe(z.array(dryRunStepSchema)),
  // Phase 8 (optional — absent in older cached results)
  approach: z
    .any()
    .transform((v) => (v === "brute" || v === "optimal" ? v : undefined))
    .optional(),
  comparison: z
    .any()
    .transform((v) => (v && typeof v === "object" ? v : undefined))
    .pipe(z.object({ keyIdea: anyStr, tradeoff: anyStr }).optional()),
});

// ── localStorage result cache (checked before the API, capped at 20) ──────
// v3: v2 entries may hold truncated AI results with empty code/dryRun.
const ANALYSIS_CACHE_KEY = "dsa-trace:analyze-cache:v3";
const ANALYSIS_CACHE_MAX = 20;

function hashProblemText(text: string): string {
  const normalized = text.trim().toLowerCase();
  let h = 0x811c9dc5;
  for (let i = 0; i < normalized.length; i++) {
    h ^= normalized.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `${h.toString(16).padStart(8, "0")}:${normalized.length}`;
}

interface AnalysisCacheEntry {
  ts: number;
  result: AnalysisResult;
}

function readAnalysisCache(): Record<string, AnalysisCacheEntry> {
  try {
    const raw = localStorage.getItem(ANALYSIS_CACHE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, AnalysisCacheEntry>) : {};
  } catch {
    return {};
  }
}

function writeAnalysisCache(cache: Record<string, AnalysisCacheEntry>): void {
  try {
    localStorage.setItem(ANALYSIS_CACHE_KEY, JSON.stringify(cache));
  } catch {
    // Quota/unavailable — the cache is best-effort only.
  }
}

function getCachedByKey(key: string): AnalysisResult | undefined {
  const cache = readAnalysisCache();
  const entry = cache[key];
  if (!entry) return undefined;
  const validation = analysisResultSchema.safeParse(entry.result);
  if (!validation.success) {
    delete cache[key];
    writeAnalysisCache(cache);
    return undefined;
  }
  // Poisoned entries from truncated AI responses (empty code/dryRun) can
  // never render — evict and refetch instead of returning a blank result.
  if (validation.data.dryRun.length === 0 || !validation.data.code.trim()) {
    delete cache[key];
    writeAnalysisCache(cache);
    return undefined;
  }
  entry.ts = Date.now(); // LRU refresh
  writeAnalysisCache(cache);
  return validation.data;
}

function setCachedByKey(key: string, result: AnalysisResult): void {
  // Never cache a result that cannot render (truncated AI response).
  if (!result.dryRun?.length || !result.code?.trim()) return;
  const cache = readAnalysisCache();
  cache[key] = { ts: Date.now(), result };
  const keys = Object.keys(cache).sort((a, b) => cache[a].ts - cache[b].ts);
  while (keys.length > ANALYSIS_CACHE_MAX) {
    const oldest = keys.shift();
    if (oldest) delete cache[oldest];
  }
  writeAnalysisCache(cache);
}

function retryAfterFromResponse(response: Response, bodyRetryAfter?: number): number | undefined {
  if (typeof bodyRetryAfter === "number" && Number.isFinite(bodyRetryAfter)) return bodyRetryAfter;
  const header = response.headers.get("retry-after");
  if (!header) return undefined;
  const secs = Number(header);
  return Number.isFinite(secs) ? Math.ceil(secs) : undefined;
}

// ── Public API ─────────────────────────────────────────────────────────────
async function fetchValidatedAnalysis(path: string, body: unknown): Promise<AnalysisResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch (err) {
    throw new AnalysisError(
      "Network error — could not reach the server. Check your connection.",
      err,
      { code: "network" },
    );
  }

  let parsedBody: { result?: unknown; error?: string; retryAfter?: number };
  try {
    parsedBody = await response.json();
  } catch {
    throw new AnalysisError(
      `Server returned an unreadable response (HTTP ${response.status}).`,
      undefined,
      { status: response.status, code: "invalid_response" },
    );
  }

  if (!response.ok) {
    const retryAfter = retryAfterFromResponse(response, parsedBody.retryAfter);
    const code =
      response.status === 429 ? "rate_limited" : response.status === 504 ? "timeout" : undefined;
    const message =
      response.status === 429
        ? "Too many requests — the server is rate limiting. Try again shortly."
        : response.status === 504
          ? "The AI request timed out. Please try again."
          : (parsedBody.error ?? `Server error: HTTP ${response.status}`);
    throw new AnalysisError(message, undefined, { status: response.status, retryAfter, code });
  }

  const validation = analysisResultSchema.safeParse(parsedBody.result);
  if (!validation.success) {
    throw new AnalysisError(
      `AI response has an unexpected structure: ${validation.error.issues.map((i) => i.message).join(", ")}. Please try again.`,
      validation.error,
      { status: response.status, code: "invalid_response" },
    );
  }

  // A schema-valid but empty payload (truncated generation) renders a blank
  // visualizer — surface it as a retryable error instead.
  if (validation.data.dryRun.length === 0 || !validation.data.code.trim()) {
    throw new AnalysisError(
      "AI returned an incomplete visualization (no steps or code). Please try again.",
      undefined,
      { status: response.status, code: "invalid_response" },
    );
  }

  return validation.data;
}

export async function analyzeProblem(problemText: string): Promise<AnalysisResult> {
  const cacheKey = hashProblemText(problemText);
  const cached = getCachedByKey(cacheKey);
  if (cached) return cached;

  const result = await fetchValidatedAnalysis("/api/analyze", { problemText });
  setCachedByKey(cacheKey, result);
  return result;
}

/** Phase 8B: generate the opposite approach (brute ↔ optimal) for a problem. */
export async function analyzeAlt(
  problem: string,
  currentApproach: "brute" | "optimal",
): Promise<AnalysisResult> {
  const target = currentApproach === "optimal" ? "brute" : "optimal";
  const cacheKey = `alt:${hashProblemText(problem)}:${target}`;
  const cached = getCachedByKey(cacheKey);
  // Ignore a cached entry labeled with the wrong approach (stale/bad generation).
  if (cached && (cached.approach === undefined || cached.approach === target)) return cached;

  const result = await fetchValidatedAnalysis("/api/analyze-alt", { problem, currentApproach });
  setCachedByKey(cacheKey, result);
  return result;
}
