import { z } from "zod";
import { AnalysisError, type AnalysisResult } from "./types";
const API_BASE_URL = import.meta.env.VITE_API_URL || "";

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
  color: z.any().transform((v) => (typeof v === "string" && v ? v : "#6366f1")),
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
  color: z.any().transform((v) => (typeof v === "string" && v ? v : "#6366f1")),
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
  color: z.any().transform((v) => (typeof v === "string" && v ? v : "#e879f9")),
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
});

// ── Public API ─────────────────────────────────────────────────────────────
export async function analyzeProblem(problemText: string): Promise<AnalysisResult> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/analyze`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ problemText }),
    });
  } catch (err) {
    throw new AnalysisError(
      "Network error — could not reach the server. Check your connection.",
      err,
    );
  }

  let body: { result?: unknown; error?: string };
  try {
    body = await response.json();
  } catch {
    throw new AnalysisError(`Server returned an unreadable response (HTTP ${response.status}).`);
  }

  if (!response.ok) {
    throw new AnalysisError(body.error ?? `Server error: HTTP ${response.status}`);
  }

  const validation = analysisResultSchema.safeParse(body.result);
  if (!validation.success) {
    throw new AnalysisError(
      `AI response has an unexpected structure: ${validation.error.issues.map((i) => i.message).join(", ")}. Please try again.`,
      validation.error,
    );
  }

  return validation.data;
}
