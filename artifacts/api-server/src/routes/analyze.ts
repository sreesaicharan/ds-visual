import { Router } from "express";
import OpenAI from "openai";
import { createHash } from "crypto";

const router = Router();

const MODELS = ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"] as const;

interface CacheEntry {
  result: unknown;
  ts: number;
  model: string;
}
const CACHE_TTL_MS = 48 * 60 * 60 * 1000;
const responseCache = new Map<string, CacheEntry>();
const explainCache = new Map<string, { text: string; ts: number }>();
const EXPLAIN_TTL_MS = 24 * 60 * 60 * 1000;

function cacheKey(text: string): string {
  return createHash("sha256").update(text.trim().toLowerCase()).digest("hex");
}

function getCached(text: string): CacheEntry | undefined {
  const entry = responseCache.get(cacheKey(text));
  if (!entry) return undefined;
  if (Date.now() - entry.ts > CACHE_TTL_MS) { responseCache.delete(cacheKey(text)); return undefined; }
  return entry;
}

function setCache(text: string, result: unknown, model: string): void {
  if (responseCache.size >= 200) {
    const oldest = [...responseCache.entries()].sort((a, b) => a[1].ts - b[1].ts)[0];
    if (oldest) responseCache.delete(oldest[0]);
  }
  responseCache.set(cacheKey(text), { result, ts: Date.now(), model });
}

const SYSTEM_PROMPT = `You are a DSA (Data Structures and Algorithms) expert. Analyze a programming problem and produce a structured dry-run of the algorithm.

Respond with ONLY valid JSON matching this exact schema (no markdown, no code fences):

{
  "pattern": "string — algorithm pattern name",
  "patternExplanation": "string — 2–3 sentences on when this pattern applies",
  "intuition": "string — 2–3 sentences on the core insight",
  "complexity": { "time": "string", "space": "string", "explanation": "string" },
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

  const cached = getCached(problemText);
  if (cached) {
    req.log.info({ model: cached.model }, "analyze: cache hit");
    res.json({ result: cached.result, cached: true, model: cached.model });
    return;
  }

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });

  async function callModel(model: string, prompt: string): Promise<string> {
    const response = await client.chat.completions.create({
      model,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });
    return response.choices[0]?.message?.content ?? "";
  }

  async function callWithFallback(prompt: string): Promise<{ text: string; model: string }> {
    let lastErr: unknown;
    for (const model of MODELS) {
      try {
        const text = await callModel(model, prompt);
        return { text, model };
      } catch (err) {
        lastErr = err;
        if (isRateLimitError(err) && model !== MODELS[MODELS.length - 1]) {
          req.log.warn({ model }, "analyze: 429 on model, trying fallback");
          continue;
        }
        throw err;
      }
    }
    throw lastErr;
  }

  let rawText: string;
  let usedModel: string;
  try {
    const result = await callWithFallback(buildUserPrompt(problemText));
    rawText = result.text;
    usedModel = result.model;
  } catch (err) {
    req.log.error({ err }, "analyze: all models failed");
    const detail = err instanceof Error ? err.message : String(err);
    if (isRateLimitError(err)) {
      res.status(429).json({ error: "The service has hit its daily AI token limit. Please try again in a few hours, or come back tomorrow." });
    } else {
      res.status(502).json({ error: `AI API error: ${detail}` });
    }
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(rawText));
  } catch {
    let retryText: string;
    try {
      const result = await callWithFallback(buildRetryPrompt(problemText));
      retryText = result.text;
      usedModel = result.model;
    } catch (err) {
      req.log.error({ err }, "analyze: retry failed");
      const detail = err instanceof Error ? err.message : String(err);
      res.status(502).json({ error: `AI API error on retry: ${detail}` });
      return;
    }
    try {
      parsed = JSON.parse(stripFences(retryText));
    } catch {
      res.status(502).json({ error: "Could not parse the AI response as JSON after two attempts. Please try again." });
      return;
    }
  }

  setCache(problemText, parsed, usedModel);
  req.log.info({ model: usedModel }, "analyze: success");
  res.json({ result: parsed, cached: false, model: usedModel });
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

  const cached = explainCache.get(key);
  if (cached && Date.now() - cached.ts < EXPLAIN_TTL_MS) {
    res.json({ explanation: cached.text }); return;
  }

  const systemPrompt =
    safeMode === "simpler"
      ? "You are a patient CS tutor explaining algorithms to a beginner. Re-explain the given step using simple everyday analogies and plain language. No jargon. 2–3 sentences max."
      : "You are a senior software engineer. Re-explain the given algorithm step with precise technical detail — mention time/space trade-offs, pointer/index reasoning, and implementation nuance. 2–4 sentences.";

  const client = new OpenAI({ apiKey, baseURL: "https://api.groq.com/openai/v1" });

  try {
    const resp = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Pattern: ${safePattern}\nStep: ${stepDescription}\n\nRe-explain this step in a ${safeMode === "simpler" ? "simpler, beginner-friendly" : "more technical and precise"} way.` },
      ],
      temperature: 0.35,
      max_tokens: 220,
    });
    const explanation = resp.choices[0]?.message?.content?.trim() ?? "";
    explainCache.set(key, { text: explanation, ts: Date.now() });
    req.log.info({ mode: safeMode }, "explain-step: success");
    res.json({ explanation });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "explain-step: failed");
    if (isRateLimitError(err)) {
      res.status(429).json({ error: "Rate limit reached. Try again later." });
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
    const resp = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      temperature: 0.3,
      max_tokens: 280,
    });
    const answer = resp.choices[0]?.message?.content?.trim() ?? "";
    req.log.info({ pattern: safePattern }, "step-chat: success");
    res.json({ answer });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "step-chat: failed");
    if (isRateLimitError(err)) {
      res.status(429).json({ error: "Rate limit reached. Try again later." });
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
  const cached = explainCache.get(cacheKeyStr);
  if (cached && Date.now() - cached.ts < EXPLAIN_TTL_MS) {
    try {
      const parsed = JSON.parse(cached.text) as { title?: string; fullText?: string };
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
    const resp = await client.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `Extract problem from URL: ${url.trim()}` },
      ],
      response_format: { type: "json_object" },
      temperature: 0.1,
      max_tokens: 700,
    });
    const text = stripFences(resp.choices[0]?.message?.content ?? "{}");
    const parsed = JSON.parse(text) as { title?: string; fullText?: string };
    explainCache.set(cacheKeyStr, { text: JSON.stringify(parsed), ts: Date.now() });
    req.log.info({ url: url.trim() }, "extract-problem: success");
    res.json({ title: parsed.title ?? "", fullText: parsed.fullText ?? "" });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "extract-problem: failed");
    if (isRateLimitError(err)) {
      res.status(429).json({ error: "Rate limit reached. Try again later." });
    } else {
      res.status(502).json({ error: `AI error: ${detail}` });
    }
  }
});

export default router;
