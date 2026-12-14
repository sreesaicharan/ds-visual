import { Router, type Response } from "express";
import OpenAI from "openai";
import { createHash } from "crypto";
import { eq } from "drizzle-orm";
import { db } from "@workspace/db";
import { analyzeCache } from "@workspace/db/schema";
import { logger } from "../lib/logger";

const router = Router();

const MODELS = ["openai/gpt-oss-120b", "qwen/qwen3.8-27b", "allam-2-7b"] as const;

interface CacheEntry {
  result: unknown;
  ts: number;
  model: string;
}
const CACHE_TTL_MS = 48 * 60 * 60 * 1000;
const responseCache = new Map<string, CacheEntry>();
const explainCache = new Map<string, { text: string; ts: number }>();
const EXPLAIN_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const GROQ_TIMEOUT_MS = 45_000;

function cacheKey(text: string): string {
  return createHash("sha256").update(text.trim().toLowerCase()).digest("hex");
}

// Simple LRU: Map preserves insertion order; hits refresh recency,
// writes evict the oldest entry once the cap is reached.
function getCachedByKey(key: string): CacheEntry | undefined {
  const entry = responseCache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.ts > CACHE_TTL_MS) { responseCache.delete(key); return undefined; }
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry;
}

function setCacheByKey(key: string, result: unknown, model: string): void {
  responseCache.delete(key);
  while (responseCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = responseCache.keys().next().value;
    if (oldest === undefined) break;
    responseCache.delete(oldest);
  }
  responseCache.set(key, { result, ts: Date.now(), model });
}

/* ── Persistent (Postgres) analyze cache — active only with DATABASE_URL ── */
let dbCacheWarned = false;

async function dbCacheGet(key: string): Promise<CacheEntry | undefined> {
  if (!process.env["DATABASE_URL"]) return undefined;
  try {
    const [row] = await db
      .select()
      .from(analyzeCache)
      .where(eq(analyzeCache.key, key))
      .limit(1);
    if (!row) return undefined;
    const ts = new Date(row.createdAt).getTime();
    if (Date.now() - ts > CACHE_TTL_MS) {
      await db.delete(analyzeCache).where(eq(analyzeCache.key, key));
      return undefined;
    }
    return { result: row.result, ts, model: row.model };
  } catch (err) {
    if (!dbCacheWarned) {
      dbCacheWarned = true;
      logger.warn({ err }, "analyze db cache get failed — memory cache only");
    }
    return undefined;
  }
}

async function dbCacheSet(key: string, result: unknown, model: string): Promise<void> {
  if (!process.env["DATABASE_URL"]) return;
  try {
    const now = new Date();
    await db
      .insert(analyzeCache)
      .values({ key, result, model, createdAt: now })
      .onConflictDoUpdate({
        target: analyzeCache.key,
        set: { result, model, createdAt: now },
      });
  } catch (err) {
    if (!dbCacheWarned) {
      dbCacheWarned = true;
      logger.warn({ err }, "analyze db cache set failed — memory cache only");
    }
  }
}

function getExplainCached(key: string): string | undefined {
  const entry = explainCache.get(key);
  if (!entry) return undefined;
  if (Date.now() - entry.ts > EXPLAIN_TTL_MS) { explainCache.delete(key); return undefined; }
  explainCache.delete(key);
  explainCache.set(key, entry);
  return entry.text;
}

function setExplainCached(key: string, text: string): void {
  explainCache.delete(key);
  while (explainCache.size >= MAX_CACHE_ENTRIES) {
    const oldest = explainCache.keys().next().value;
    if (oldest === undefined) break;
    explainCache.delete(oldest);
  }
  explainCache.set(key, { text, ts: Date.now() });
}

// Identical in-flight analyze requests share one promise (dedupe).
const inFlight = new Map<string, Promise<{ parsed: unknown; model: string }>>();

/** Log-safe error summary — never raw errors (may carry headers/request data). */
function errInfo(err: unknown): { status?: number; message: string } {
  const status = (err as { status?: unknown })?.status;
  return {
    status: typeof status === "number" ? status : undefined,
    message: err instanceof Error ? err.message : String(err),
  };
}

class UpstreamError extends Error {
  constructor(
    public status: number,
    message: string,
    public retryAfter?: number,
  ) {
    super(message);
    this.name = "UpstreamError";
  }
}

function isTimeoutError(err: unknown): boolean {
  const e = err as { code?: unknown; name?: unknown };
  return e?.code === "GROQ_TIMEOUT" || e?.name === "AbortError";
}

function retryAfterOf(err: unknown): number | undefined {
  const anyErr = err as {
    headers?: { get?: (k: string) => string | null } | Record<string, string | undefined>;
    response?: { headers?: { get?: (k: string) => string | null } | Record<string, string | undefined> };
  };
  const read = (h: typeof anyErr.headers): string | undefined => {
    if (!h) return undefined;
    if (typeof h.get === "function") return h.get("retry-after") ?? undefined;
    return (h as Record<string, string | undefined>)["retry-after"];
  };
  const raw = read(anyErr?.headers) ?? read(anyErr?.response?.headers);
  if (!raw) return undefined;
  const secs = Number(raw);
  if (Number.isFinite(secs)) return Math.max(0, Math.ceil(secs));
  const when = Date.parse(raw);
  if (!Number.isNaN(when)) return Math.max(0, Math.ceil((when - Date.now()) / 1000));
  return undefined;
}

function isTransientError(err: unknown): boolean {
  if (isTimeoutError(err) || isRateLimitError(err)) return false;
  const status = (err as { status?: unknown })?.status;
  if (typeof status === "number") return status >= 500;
  const name = (err as { name?: unknown })?.name;
  if (name === "APIConnectionError") return true;
  return (
    err instanceof Error &&
    /connection|network|fetch failed|socket|ECONNRESET|ETIMEDOUT/i.test(err.message)
  );
}

type ChatParams = Parameters<InstanceType<typeof OpenAI>["chat"]["completions"]["create"]>[0];

/** One Groq chat call with a 45s AbortController timeout. Returns text content. */
async function groqText(client: OpenAI, params: ChatParams): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), GROQ_TIMEOUT_MS);
  try {
    const response = (await client.chat.completions.create(params, {
      signal: controller.signal,
    })) as { choices?: Array<{ message?: { content?: string | null } | null }> };
    return response.choices?.[0]?.message?.content ?? "";
  } catch (err) {
    if (controller.signal.aborted) {
      const timeoutErr = new Error(`Groq request timed out after ${GROQ_TIMEOUT_MS / 1000}s`) as Error & {
        code?: string;
      };
      timeoutErr.code = "GROQ_TIMEOUT";
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

function sendUpstreamError(res: Response, err: unknown, prefix = "AI API error"): void {
  if (isTimeoutError(err) || (err instanceof UpstreamError && err.status === 504)) {
    res.status(504).json({ error: "AI request timed out. Please try again." });
    return;
  }
  const retryAfter =
    err instanceof UpstreamError && err.status === 429
      ? err.retryAfter
      : isRateLimitError(err)
        ? retryAfterOf(err)
        : undefined;
  if (retryAfter !== undefined || (err instanceof UpstreamError && err.status === 429)) {
    const secs = retryAfter ?? 60;
    res.set("Retry-After", String(secs));
    res.status(429).json({ error: "rate_limited", retryAfter: secs });
    return;
  }
  const detail = err instanceof Error ? err.message : String(err);
  res.status(502).json({ error: `${prefix}: ${detail}` });
}

async function callModelWithFallback(
  client: OpenAI,
  systemPrompt: string,
  userPrompt: string,
  warn: (model: string, err: unknown) => void,
): Promise<{ text: string; model: string }> {
  async function callOnce(model: string): Promise<string> {
    return groqText(client, {
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
      // Without an explicit cap the reasoning models burn the default output
      // budget on thinking and emit truncated/empty JSON (empty code/dryRun).
      // allam-2-7b hard-caps max_tokens at 4096, so cap per model.
      max_tokens: model === "allam-2-7b" ? 4096 : 8192,
    });
  }

  // Retry once on 5xx/network errors only; 429/timeout/other fail fast.
  async function callWithRetry(model: string): Promise<string> {
    try {
      return await callOnce(model);
    } catch (err) {
      if (isRateLimitError(err) || isTimeoutError(err) || !isTransientError(err)) throw err;
      return callOnce(model);
    }
  }

  let lastErr: unknown;
  let rateRetryAfter: number | undefined;
  let sawRateLimit = false;
  for (const model of MODELS) {
    try {
      const text = await callWithRetry(model);
      return { text, model };
    } catch (err) {
      lastErr = err;
      if (isTimeoutError(err)) throw new UpstreamError(504, "Groq request timed out after 45s");
      if (isRateLimitError(err)) {
        sawRateLimit = true;
        rateRetryAfter = retryAfterOf(err) ?? rateRetryAfter;
      }
      warn(model, err);
    }
  }
  if (sawRateLimit) throw new UpstreamError(429, "Groq rate limit on all models", rateRetryAfter);
  throw lastErr;
}

const SYSTEM_PROMPT = `You are a DSA (Data Structures and Algorithms) expert. Analyze a programming problem and produce a structured dry-run of the algorithm.

Respond with ONLY valid JSON matching this exact schema (no markdown, no code fences):

{
  "pattern": "string — algorithm pattern name",
  "patternExplanation": "string — 2–3 sentences on when this pattern applies",
  "intuition": "string — 2–3 sentences on the core insight",
  "complexity": { "time": "string — Big-O in plain text like O(n log n)", "space": "string — Big-O in plain text", "explanation": "string", "timeWhy": "string — why this time, under 12 words", "spaceWhy": "string — why this space, under 12 words" },
  "approach": "brute|optimal — which approach this dry-run uses",
  "keyInsights": ["3–5 key observations"],
  "commonMistakes": ["2–4 common errors"],
  "edgeCases": ["2–4 edge cases"],
  "memoryHook": "string — one memorable line",
  "code": "string — Python solution (\\n for newlines). Line numbers must match codeLineStart/End in dryRun.",
  "javaCode": "string — equivalent Java solution, full class + method (\\n for newlines).",
  "cppCode": "string — equivalent C++ solution, full class + method (\\n for newlines).",
  "similarProblems": [
    { "title": "string", "pattern": "string", "difficulty": "Easy|Medium|Hard", "why": "string — 1 sentence why it's similar" }
  ],
  "dryRun": [
    {
      "stepNumber": 1,
      "description": "string — what happens",
      "codeLineStart": 1,
      "codeLineEnd": 1,
      "state": {
        "arrays": [{ "name": "string", "cells": [{ "value": "str|num", "highlighted": false, "color": "optional hex" }], "pointers": [{ "name": "string", "index": 0, "color": "#hex" }] }],
        "hashmaps": [{ "name": "string", "entries": [{ "key": "string", "value": "str|num", "highlighted": false }] }],
        "linkedLists": [{ "name": "string", "nodes": [{ "id": "n0", "value": "str|num", "highlighted": false, "color": "optional hex" }], "pointers": [{ "name": "string", "nodeId": "n0", "color": "#hex" }], "isDoubly": false }],
        "trees": [{ "name": "string", "nodes": [{ "id": "n0", "value": "str|num", "highlighted": false, "color": "optional hex", "children": ["n1","n2"] }], "root": "n0", "visitedNodes": [] }],
        "graphs": [{ "name": "string", "nodes": [{ "id": "0", "value": "str|num", "highlighted": false }], "edges": [{ "from": "0", "to": "1", "highlighted": false, "directed": true, "weight": null }], "visitedNodes": [], "directed": true }],
        "matrices": [{ "name": "string", "cells": [[{ "value": "str|num", "highlighted": false, "color": "optional hex", "visited": false }]], "pointers": [{ "name": "string", "row": 0, "col": 0, "color": "#hex" }] }],
        "stacks": [{ "name": "string", "items": [{ "value": "str|num", "highlighted": false, "color": "optional hex" }], "lastAction": "push|pop|null" }],
        "queues": [{ "name": "string", "items": [{ "value": "str|num", "highlighted": false, "color": "optional hex" }], "lastAction": "enqueue|dequeue|null" }],
        "variables": [{ "name": "string", "value": "str|num|bool|null", "changed": false }]
      }
    }
  ]
}

Rules:
- 8–20 dryRun steps, one per meaningful action.
- Every step must include full state of ALL active data structures (not just changed ones).
- Use vivid distinct hex colors: "#ef4444" "#3b82f6" "#22c55e" "#f59e0b" "#8b5cf6" "#ec4899".
- codeLineStart/End are 1-indexed Python line numbers.
- Pick the right structure: arrays→arrays, hashmaps→hashmaps, linked list→linkedLists, binary/n-ary tree→trees, graph/adjacency→graphs, 2D grid→matrices, bracket/monotonic stack→stacks, BFS level queue→queues. Leave unused arrays empty [].
- Matrices: cells is a 2D array (array of rows). Include ALL cells every step; only highlighted/visited changes.
- Stacks: items[0] is bottom, items[last] is top. lastAction = "push" or "pop".
- Queues: items[0] is front. lastAction = "enqueue" or "dequeue".
- Node/cell ids must be stable across ALL steps.
- similarProblems: 3 problems with same or related pattern.
- approach: "optimal" for the intended efficient solution ("brute" only when showing the naive one). Big-O strings are plain text like "O(n log n)"; timeWhy/spaceWhy are under 12 words each.
- Return ONLY the JSON object. Nothing else.`;

function buildUserPrompt(problemText: string): string {
  return `Analyze this DSA problem and produce the dry-run JSON:\n\n${problemText}\n\nRespond with ONLY the raw JSON object. No markdown, no code fences, nothing outside the JSON.`;
}

function buildRetryPrompt(problemText: string): string {
  return `Your previous response could not be parsed as JSON. Try again.\n\n${problemText}\n\nCRITICAL: Respond with a single valid JSON object starting with { and ending with }. No markdown, no \`\`\`json. Just raw JSON.`;
}

function stripFences(raw: string): string {
  return raw.replace(/^```(?:json)?\s*/i, "").replace(/\s*```\s*$/i, "").trim();
}

/**
 * A usable analysis must carry real solution code and a non-trivial dry run.
 * Truncated AI responses can parse as valid JSON yet have empty `code` and/or
 * an empty/short `dryRun` — returning or caching those renders a blank
 * visualizer, so they are treated as failures and regenerated instead.
 */
function isUsableAnalysis(parsed: unknown): boolean {
  if (!parsed || typeof parsed !== "object") return false;
  const o = parsed as { code?: unknown; dryRun?: unknown };
  if (typeof o.code !== "string" || o.code.trim().length < 20) return false;
  if (!Array.isArray(o.dryRun)) return false;
  const goodSteps = o.dryRun.filter((s) => {
    const step = s as { description?: unknown } | null;
    return typeof step?.description === "string" && step.description.trim().length > 0;
  });
  return goodSteps.length >= 4;
}

function isRateLimitError(err: unknown): boolean {
  if (err instanceof Error) {
    const msg = err.message.toLowerCase();
    if (msg.includes("429") || msg.includes("rate limit") || msg.includes("tpd") || msg.includes("token")) return true;
  }
  const e = err as { status?: number };
  return e?.status === 429;
}

// ── /api/analyze ─────────────────────────────────────────────────────────────
router.post("/analyze", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) { res.status(500).json({ error: "GROQ_API_KEY is not configured on the server." }); return; }

  const { problemText } = req.body as { problemText?: unknown };
  if (!problemText || typeof problemText !== "string" || !problemText.trim()) {
    res.status(400).json({ error: "problemText is required and must be a non-empty string." }); return;
  }

  if (problemText.length > 8000) {
    res.status(400).json({ error: "Problem text is too long (max 8000 characters)." });
    return;
  }

  const key = cacheKey(problemText);
  const problem: string = problemText;
  const cached = getCachedByKey(key);
  // Never serve a cached entry that lacks code/steps — regenerate instead.
  if (cached && !isUsableAnalysis(cached.result)) responseCache.delete(key);
  if (cached && isUsableAnalysis(cached.result)) {
    req.log.info({ model: cached.model }, "analyze: cache hit");
    res.locals.model = cached.model;
    res.json({ result: cached.result, cached: true, model: cached.model });
    return;
  }

  // Persistent cache (Postgres when configured): survives restarts.
  const dbCached = await dbCacheGet(key);
  if (dbCached && isUsableAnalysis(dbCached.result)) {
    setCacheByKey(key, dbCached.result, dbCached.model);
    req.log.info({ model: dbCached.model }, "analyze: db cache hit");
    res.locals.model = dbCached.model;
    res.json({ result: dbCached.result, cached: true, model: dbCached.model });
    return;
  }

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });

  async function callWithFallback(prompt: string): Promise<{ text: string; model: string }> {
    return callModelWithFallback(client, SYSTEM_PROMPT, prompt, (model, err) =>
      req.log.warn(
        { model, err: errInfo(err) },
        isRateLimitError(err) ? "analyze: 429 on model, trying fallback" : "analyze: model failed, trying fallback",
      ),
    );
  }

  async function doAnalyze(): Promise<{ parsed: unknown; model: string }> {
    const first = await callWithFallback(buildUserPrompt(problem));
    let parsed: unknown;
    let usedModel = first.model;
    try {
      parsed = JSON.parse(stripFences(first.text));
    } catch {
      const retry = await callWithFallback(buildRetryPrompt(problem));
      usedModel = retry.model;
      try {
        parsed = JSON.parse(stripFences(retry.text));
      } catch {
        throw new Error("Could not parse the AI response as JSON after two attempts. Please try again.");
      }
    }
    if (!isUsableAnalysis(parsed)) {
      // Valid JSON but missing code and/or steps — one corrective retry,
      // then fail loudly instead of caching/returning a blank visualization.
      const retry = await callWithFallback(
        buildRetryPrompt(problem) +
          `\n\nYour previous response was missing the solution code or had too FEW dryRun steps. The JSON MUST include a non-empty "code" field (the full Python solution) and a "dryRun" array with at least 8 steps covering the full execution from start to finish. Do not return empty code or an empty/short dryRun.`,
      );
      usedModel = retry.model;
      try {
        parsed = JSON.parse(stripFences(retry.text));
      } catch {
        throw new Error("Could not parse the AI response as JSON. Please try again.");
      }
    }
    if (!isUsableAnalysis(parsed)) {
      throw new Error("AI returned an incomplete visualization (missing code or steps). Please try again.");
    }
    setCacheByKey(key, parsed, usedModel);
    void dbCacheSet(key, parsed, usedModel);
    return { parsed, model: usedModel };
  }

  // Dedupe: identical concurrent requests share the same in-flight promise.
  let promise = inFlight.get(key);
  if (!promise) {
    promise = doAnalyze();
    inFlight.set(key, promise);
    const cleanup = () => {
      if (inFlight.get(key) === promise) inFlight.delete(key);
    };
    promise.then(cleanup, cleanup);
  }

  try {
    const { parsed, model } = await promise;
    res.locals.model = model;
    req.log.info({ model }, "analyze: success");
    res.json({ result: parsed, cached: false, model });
  } catch (err) {
    req.log.error({ err: errInfo(err) }, "analyze: failed");
    sendUpstreamError(res, err);
  }
});

// ── /api/analyze-alt ─────────────────────────────────────────────────────────
// Returns the OPPOSITE approach (brute ↔ optimal) for a problem, in the same
// response schema as /api/analyze — plus a `comparison` pair inside the result.
router.post("/analyze-alt", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) { res.status(500).json({ error: "GROQ_API_KEY is not configured on the server." }); return; }

  const { problem, currentApproach } = req.body as { problem?: unknown; currentApproach?: unknown };
  if (!problem || typeof problem !== "string" || !problem.trim()) {
    res.status(400).json({ error: "problem is required and must be a non-empty string." }); return;
  }
  if (problem.length > 8000) {
    res.status(400).json({ error: "Problem text is too long (max 8000 characters)." }); return;
  }
  if (currentApproach !== "brute" && currentApproach !== "optimal") {
    res.status(400).json({ error: 'currentApproach must be "brute" or "optimal".' }); return;
  }

  const target = currentApproach === "optimal" ? "brute" : "optimal";
  const key = cacheKey(`${problem}__alt2__${target}`);
  const cached = getCachedByKey(key);
  // Never serve a cached entry that lacks code/steps — regenerate instead.
  if (cached && !isUsableAnalysis(cached.result)) responseCache.delete(key);
  if (cached && isUsableAnalysis(cached.result)) {
    req.log.info({ model: cached.model }, "analyze-alt: cache hit");
    res.locals.model = cached.model;
    res.json({ result: cached.result, cached: true, model: cached.model });
    return;
  }

  const altDbCached = await dbCacheGet(key);
  if (altDbCached && isUsableAnalysis(altDbCached.result)) {
    setCacheByKey(key, altDbCached.result, altDbCached.model);
    req.log.info({ model: altDbCached.model }, "analyze-alt: db cache hit");
    res.locals.model = altDbCached.model;
    res.json({ result: altDbCached.result, cached: true, model: altDbCached.model });
    return;
  }

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });
  const techniqueGuide =
    target === "brute"
      ? 'Use the straightforward NESTED-LOOP / exhaustive-check method: try every possibility systematically (e.g. nested loops over all pairs). Do NOT use a hash map, dictionary, or set for lookups, and do NOT use sorting or two pointers. complexity.time must reflect the exhaustive search (for Two Sum that is "O(n²)").'
      : "Use the EFFICIENT method (hash map lookup, two pointers, binary search as appropriate). Do NOT use nested-loop brute force. complexity.time must reflect the efficient method.";
  const altSystemPrompt =
    SYSTEM_PROMPT +
    `\n\nApproach requirement: produce the ${target} approach for this problem (currently showing ${currentApproach}). Ignore any solution code shown in the problem text and write a fresh ${target} solution from scratch.\nTechnique: ${techniqueGuide}\nSet "approach" to "${target}" in the JSON. Also include "comparison": { "keyIdea": "core idea of the ${target} approach, under 12 words", "tradeoff": "one short sentence on how it trades off against the ${currentApproach} approach" }.`;

  async function doAlt(): Promise<{ parsed: unknown; model: string }> {
    const warn = (model: string, err: unknown) =>
      req.log.warn(
        { model, err: errInfo(err) },
        isRateLimitError(err) ? "analyze-alt: 429 on model, trying fallback" : "analyze-alt: model failed, trying fallback",
      );

    const parseOrThrow = (text: string): unknown => {
      try {
        return JSON.parse(stripFences(text));
      } catch {
        throw new Error("Could not parse the AI response as JSON after two attempts. Please try again.");
      }
    };

    // Wrong-approach guard: explicit approach field mismatch, a missing
    // comparison block (the model ignored the alt instructions on attempt 1),
    // or an unusable payload (missing code / too few dryRun steps).
    const approachMismatch = (parsed: unknown): boolean => {
      if (!isUsableAnalysis(parsed)) return true;
      const o = parsed as { approach?: unknown; comparison?: { keyIdea?: unknown } };
      if ((o.approach === "brute" || o.approach === "optimal") && o.approach !== target) return true;
      return !(o.comparison && typeof o.comparison.keyIdea === "string" && o.comparison.keyIdea.trim());
    };

    const first = await callModelWithFallback(client, altSystemPrompt, buildUserPrompt(problem as string), warn);
    let parsed: unknown;
    let usedModel = first.model;
    try {
      parsed = JSON.parse(stripFences(first.text));
    } catch {
      const retry = await callModelWithFallback(client, altSystemPrompt, buildRetryPrompt(problem as string), warn);
      usedModel = retry.model;
      parsed = parseOrThrow(retry.text);
    }

    if (approachMismatch(parsed)) {
      const correction =
        buildRetryPrompt(problem as string) +
        `\n\nYour previous attempt did not produce the ${target} approach. Try again from scratch following this technique strictly:\n${techniqueGuide}\nSet "approach" to "${target}" and include the "comparison" object.`;
      const second = await callModelWithFallback(client, altSystemPrompt, correction, warn);
      usedModel = second.model;
      parsed = parseOrThrow(second.text);
      const o = parsed as { approach?: unknown };
      if ((o.approach === "brute" || o.approach === "optimal") && o.approach !== target) {
        throw new Error(`Model returned the wrong approach after retry (expected ${target}). Please try again.`);
      }
    }

    if (!isUsableAnalysis(parsed)) {
      throw new Error("AI returned an incomplete visualization (missing code or steps). Please try again.");
    }
    setCacheByKey(key, parsed, usedModel);
    void dbCacheSet(key, parsed, usedModel);
    return { parsed, model: usedModel };
  }

  // Dedupe shares the analyze in-flight map (cache keys are distinct).
  let promise = inFlight.get(key);
  if (!promise) {
    promise = doAlt();
    inFlight.set(key, promise);
    const cleanup = () => {
      if (inFlight.get(key) === promise) inFlight.delete(key);
    };
    promise.then(cleanup, cleanup);
  }

  try {
    const { parsed, model } = await promise;
    res.locals.model = model;
    req.log.info({ model }, "analyze-alt: success");
    res.json({ result: parsed, cached: false, model });
  } catch (err) {
    req.log.error({ err: errInfo(err) }, "analyze-alt: failed");
    sendUpstreamError(res, err);
  }
});

// ── /api/explain-step ────────────────────────────────────────────────────────
router.post("/explain-step", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) { res.status(500).json({ error: "GROQ_API_KEY is not configured on the server." }); return; }

  const { stepDescription, pattern, mode } = req.body as {
    stepDescription?: unknown; pattern?: unknown; mode?: unknown;
  };

  if (!stepDescription || typeof stepDescription !== "string" || !stepDescription.trim()) {
    res.status(400).json({ error: "stepDescription is required." }); return;
  }

  const safeMode = mode === "technical" ? "technical" : "simpler";
  const safePattern = typeof pattern === "string" ? pattern : "unknown";

  const key = createHash("sha256")
    .update(`explain:${safeMode}:${stepDescription.trim().toLowerCase()}`)
    .digest("hex");

  const cachedText = getExplainCached(key);
  if (cachedText !== undefined) {
    res.json({ explanation: cachedText }); return;
  }

  const systemPrompt =
    safeMode === "simpler"
      ? "You are a patient CS tutor explaining algorithms to a beginner. Re-explain the given step using simple everyday analogies and plain language. No jargon. 2–3 sentences max."
      : "You are a senior software engineer. Re-explain the given algorithm step with precise technical detail — mention time/space trade-offs, pointer/index reasoning, and implementation nuance. 2–4 sentences.";

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });

  try {
    const explanation = (
      await groqText(client, {
        model: "qwen/qwen3.8-27b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Pattern: ${safePattern}\nStep: ${stepDescription}\n\nRe-explain this step in a ${safeMode === "simpler" ? "simpler, beginner-friendly" : "more technical and precise"} way.` },
        ],
        temperature: 0.35,
        max_tokens: 220,
      })
    ).trim();
    setExplainCached(key, explanation);
    res.locals.model = "qwen/qwen3.8-27b";
    req.log.info({ mode: safeMode }, "explain-step: success");
    res.json({ explanation });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    req.log.error({ err: errInfo(err) }, "explain-step: failed");
    if (isTimeoutError(err)) {
      res.status(504).json({ error: "AI request timed out. Please try again." });
    } else if (isRateLimitError(err)) {
      const retryAfter = retryAfterOf(err) ?? 60;
      res.set("Retry-After", String(retryAfter));
      res.status(429).json({ error: "rate_limited", retryAfter });
    } else {
      res.status(502).json({ error: `AI error: ${detail}` });
    }
  }
});

// ── /api/step-chat ────────────────────────────────────────────────────────────
router.post("/step-chat", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) { res.status(500).json({ error: "GROQ_API_KEY is not configured." }); return; }

  const { question, stepDescription, codeSnippet, variables, pattern } = req.body as {
    question?: unknown; stepDescription?: unknown; codeSnippet?: unknown;
    variables?: unknown; pattern?: unknown;
  };

  if (!question || typeof question !== "string" || !question.trim()) {
    res.status(400).json({ error: "question is required." }); return;
  }
  if (!stepDescription || typeof stepDescription !== "string") {
    res.status(400).json({ error: "stepDescription is required." }); return;
  }

  const safePattern = typeof pattern === "string" ? pattern : "unknown";
  const safeSnippet = typeof codeSnippet === "string" ? codeSnippet : "";
  const safeVars = Array.isArray(variables)
    ? (variables as Array<{ name: string; value: unknown }>)
        .map((v) => `${v.name} = ${JSON.stringify(v.value)}`)
        .join(", ")
    : "";

  const systemPrompt = `You are a DSA tutor answering a question about a specific algorithm step. Be grounded in the exact context provided (pattern, code, variable state). Give a concise, direct answer in 2–4 sentences. Avoid generic textbook answers — address the specific state and code shown.`;

  const userPrompt = `Algorithm pattern: ${safePattern}
Current step: ${stepDescription}
${safeSnippet ? `Code context:\n${safeSnippet}\n` : ""}${safeVars ? `Variable state: ${safeVars}\n` : ""}
Question: ${question}`;

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });
  try {
    const answer = (
      await groqText(client, {
        model: "qwen/qwen3.8-27b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.3,
        max_tokens: 280,
      })
    ).trim();
    res.locals.model = "qwen/qwen3.8-27b";
    req.log.info({ pattern: safePattern }, "step-chat: success");
    res.json({ answer });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    req.log.error({ err: errInfo(err) }, "step-chat: failed");
    if (isTimeoutError(err)) {
      res.status(504).json({ error: "AI request timed out. Please try again." });
    } else if (isRateLimitError(err)) {
      const retryAfter = retryAfterOf(err) ?? 60;
      res.set("Retry-After", String(retryAfter));
      res.status(429).json({ error: "rate_limited", retryAfter });
    } else {
      res.status(502).json({ error: `AI error: ${detail}` });
    }
  }
});

// ── /api/extract-problem ──────────────────────────────────────────────────────
router.post("/extract-problem", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) { res.status(500).json({ error: "GROQ_API_KEY is not configured." }); return; }

  const { url } = req.body as { url?: unknown };
  if (!url || typeof url !== "string" || !url.trim()) {
    res.status(400).json({ error: "url is required." }); return;
  }

  const cacheKeyStr = createHash("sha256").update(`extract:${url.trim().toLowerCase()}`).digest("hex");
  const cachedText = getExplainCached(cacheKeyStr);
  if (cachedText !== undefined) {
    try {
      const parsed = JSON.parse(cachedText) as { title?: string; fullText?: string };
      res.json({ title: parsed.title ?? "", fullText: parsed.fullText ?? "", cached: true });
      return;
    } catch { /* fall through */ }
  }

  const systemPrompt = `You are a DSA problem database. Given a LeetCode, HackerRank, or Codeforces problem URL, recall the exact problem from your training data.

Return ONLY valid JSON (no markdown, no code fences):
{
  "title": "Problem Title",
  "fullText": "Problem Title\\n\\n<full problem statement with examples and constraints>"
}

Use the URL slug to identify the problem. Include: problem title, description, input/output format, examples, and constraints. If unsure of the exact problem, make your best attempt using the slug.`;

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });
  try {
    const text = stripFences(
      await groqText(client, {
        model: "qwen/qwen3.8-27b",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: `Extract problem from URL: ${url.trim()}` },
        ],
        response_format: { type: "json_object" },
        temperature: 0.1,
        max_tokens: 700,
      }),
    );
    const parsed = JSON.parse(text) as { title?: string; fullText?: string };
    setExplainCached(cacheKeyStr, JSON.stringify(parsed));
    res.locals.model = "qwen/qwen3.8-27b";
    req.log.info({ url: url.trim() }, "extract-problem: success");
    res.json({ title: parsed.title ?? "", fullText: parsed.fullText ?? "" });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    req.log.error({ err: errInfo(err) }, "extract-problem: failed");
    if (isTimeoutError(err)) {
      res.status(504).json({ error: "AI request timed out. Please try again." });
    } else if (isRateLimitError(err)) {
      const retryAfter = retryAfterOf(err) ?? 60;
      res.set("Retry-After", String(retryAfter));
      res.status(429).json({ error: "rate_limited", retryAfter });
    } else {
      res.status(502).json({ error: `AI error: ${detail}` });
    }
  }
});

// ── /api/hint ──────────────────────────────────────────────────────────────
// Progressive hints for sheet solution pages: level 1 names the pattern,
// level 2 outlines the approach, level 3 adds pseudocode-level detail.
// Never returns compilable code.
router.post("/hint", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) { res.status(500).json({ error: "GROQ_API_KEY is not configured." }); return; }

  const { title, stepTitle, topicTitle, level } = req.body as {
    title?: unknown; stepTitle?: unknown; topicTitle?: unknown; level?: unknown;
  };
  if (!title || typeof title !== "string" || !title.trim()) {
    res.status(400).json({ error: "title is required." });
    return;
  }
  const safeLevel = Math.min(3, Math.max(1, Math.floor(Number(level) || 1)));
  const safeStep = typeof stepTitle === "string" ? stepTitle : "";
  const safeTopic = typeof topicTitle === "string" ? topicTitle : "";

  const key = createHash("sha256")
    .update(`hint:${safeLevel}:${safeStep}:${safeTopic}:${title.trim().toLowerCase()}`)
    .digest("hex");
  const cached = getExplainCached(key);
  if (cached !== undefined) {
    res.json({ hint: cached });
    return;
  }

  const systemPrompt =
    safeLevel === 1
      ? "You are a DSA tutor giving a DIRECTIONAL hint only. Name the pattern/data structure to use and the single key insight in 1-2 sentences. Do NOT give step-by-step instructions, pseudocode, or code."
      : safeLevel === 2
        ? "You are a DSA tutor giving an APPROACH hint. Outline the solution approach step-by-step in plain words (no code), and mention the target time/space complexity. Do not write actual code."
        : "You are a DSA tutor giving a DETAILED hint. Give a pseudocode-level outline (short pseudo-lines are okay, but no compilable code in any language), the complexity analysis, and edge cases to watch for.";

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });
  try {
    const hint = (
      await groqText(client, {
        model: "qwen/qwen3.8-27b",
        messages: [
          { role: "system", content: systemPrompt },
          {
            role: "user",
            content: `Problem: ${title.trim()}\nSection: ${safeStep} — ${safeTopic}\nHint level ${safeLevel} of 3.`,
          },
        ],
        temperature: 0.3,
        max_tokens: 260,
      })
    ).trim();
    setExplainCached(key, hint);
    req.log.info({ level: safeLevel }, "hint: success");
    res.json({ hint });
  } catch (err) {
    req.log.error({ err: errInfo(err) }, "hint: failed");
    sendUpstreamError(res, err);
  }
});

export default router;
