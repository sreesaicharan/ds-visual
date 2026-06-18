import { Router } from "express";
import OpenAI from "openai";

const router = Router();

// ── System prompt (mirrored from dsa-visualizer prompts.ts) ──────────────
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

router.post("/analyze", async (req, res) => {
  const apiKey = process.env["GROQ_API_KEY"] ?? process.env["VITE_GROQ_API_KEY"];
  if (!apiKey) {
    res.status(500).json({ error: "GROQ_API_KEY is not configured on the server." });
    return;
  }

  const { problemText } = req.body as { problemText?: unknown };
  if (!problemText || typeof problemText !== "string" || !problemText.trim()) {
    res.status(400).json({ error: "problemText is required and must be a non-empty string." });
    return;
  }

  const client = new OpenAI({
    apiKey,
    baseURL: "https://api.groq.com/openai/v1",
  });

  async function callGroq(prompt: string): Promise<string> {
    const response = await client.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.2,
    });
    return response.choices[0]?.message?.content ?? "";
  }

  let rawText: string;
  try {
    rawText = await callGroq(buildUserPrompt(problemText));
  } catch (err) {
    req.log.error({ err }, "Groq API error (first attempt)");
    const detail = err instanceof Error ? err.message : String(err);
    res.status(502).json({ error: `Groq API error: ${detail}` });
    return;
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripFences(rawText));
  } catch {
    // Retry once
    let retryText: string;
    try {
      retryText = await callGroq(buildRetryPrompt(problemText));
    } catch (err) {
      req.log.error({ err }, "Groq API error (retry)");
      const detail = err instanceof Error ? err.message : String(err);
      res.status(502).json({ error: `Groq API error on retry: ${detail}` });
      return;
    }

    try {
      parsed = JSON.parse(stripFences(retryText));
    } catch {
      res.status(502).json({
        error: "Could not parse the AI response as JSON after two attempts. Please try again.",
      });
      return;
    }
  }

  res.json({ result: parsed });
});

export default router;
