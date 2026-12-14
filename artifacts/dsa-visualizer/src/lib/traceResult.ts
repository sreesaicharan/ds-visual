/**
 * Converts real execution traces (Python settrace / Java interpreter) into
 * an AnalysisResult the existing visualizer can play back: scalar locals
 * become variables, lists become arrays, dicts become hashmaps, nested
 * lists become matrices, and the live call stack rides along per step.
 */
import type {
  AnalysisResult,
  ArrayState,
  DryRunStep,
  HashMapState,
  MatrixState,
  Variable,
} from "./ai/types";
import type { TraceRunResult, TraceSnapshotRaw, TraceValue } from "./traceTypes";

const MAX_RENDER_STEPS = 300;

function displayStr(v: TraceValue): string {
  if (v === null) return "null";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (v.kind === "array") return `[${v.items.map(displayStr).join(", ")}]`.slice(0, 80);
  if (v.kind === "set") return `{${v.items.map(displayStr).join(", ")}}`.slice(0, 80);
  if (v.kind === "dict") {
    return `{${v.entries.map(([k, val]) => `${k}: ${displayStr(val)}`).join(", ")}}`.slice(0, 80);
  }
  return v.text;
}

function isScalar(v: TraceValue): v is string | number | boolean | null {
  return v === null || typeof v !== "object";
}

function toVariables(locals: Record<string, TraceValue>, prev?: Map<string, string>): Variable[] {
  const vars: Variable[] = [];
  for (const [name, v] of Object.entries(locals)) {
    if (isScalar(v)) {
      vars.push({
        name,
        value: typeof v === "boolean" ? v : v,
        changed: prev ? prev.get(name) !== JSON.stringify(v) : false,
      });
    } else if (v.kind === "repr") {
      vars.push({ name, value: v.text, changed: prev ? prev.get(name) !== JSON.stringify(v) : false });
    }
  }
  return vars;
}

function toArraysAndMaps(locals: Record<string, TraceValue>): {
  arrays: ArrayState[];
  hashmaps: HashMapState[];
  matrices: MatrixState[];
} {
  const arrays: ArrayState[] = [];
  const hashmaps: HashMapState[] = [];
  const matrices: MatrixState[] = [];
  for (const [name, v] of Object.entries(locals)) {
    if (!v || typeof v !== "object") continue;
    if (v.kind === "array") {
      if (v.items.length > 0 && v.items.every((it) => it && typeof it === "object" && it.kind === "array")) {
        matrices.push({
          name,
          cells: (v.items as Array<{ kind: "array"; items: TraceValue[] }>).map((row) =>
            row.items.map((c) => ({ value: displayStr(c), highlighted: false })),
          ),
          pointers: [],
        });
      } else {
        arrays.push({
          name,
          cells: v.items.map((c) => ({
            value: typeof c === "number" ? c : displayStr(c),
            highlighted: false,
          })),
          pointers: [],
        });
      }
    } else if (v.kind === "set") {
      arrays.push({
        name,
        cells: v.items.map((c) => ({ value: typeof c === "number" ? c : displayStr(c), highlighted: false })),
        pointers: [],
      });
    } else if (v.kind === "dict") {
      hashmaps.push({
        name,
        entries: v.entries.map(([k, val]) => ({
          key: k,
          value: displayStr(val),
          highlighted: false,
        })),
      });
    }
  }
  return { arrays, hashmaps, matrices };
}

function dedupeSnapshots(snaps: TraceSnapshotRaw[]): TraceSnapshotRaw[] {
  const out: TraceSnapshotRaw[] = [];
  let lastKey = "";
  for (const s of snaps) {
    const key = `${s.fn}:${s.line}:${JSON.stringify(s.locals)}`;
    if (key === lastKey) continue;
    lastKey = key;
    out.push(s);
  }
  return out;
}

function sampleSteps(snaps: TraceSnapshotRaw[], max: number): TraceSnapshotRaw[] {
  if (snaps.length <= max) return snaps;
  const picked: TraceSnapshotRaw[] = [];
  for (let i = 0; i < max; i++) {
    picked.push(snaps[Math.round((i * (snaps.length - 1)) / (max - 1))]);
  }
  return picked;
}

export function traceResultToAnalysis(
  run: TraceRunResult,
  language: "python" | "java",
  code: string,
): AnalysisResult {
  const deduped = dedupeSnapshots(run.snapshots);
  const sampled = sampleSteps(deduped, MAX_RENDER_STEPS);

  const steps: DryRunStep[] = [];
  let prevLocals: Map<string, string> | undefined;
  sampled.forEach((snap, idx) => {
    const { arrays, hashmaps, matrices } = toArraysAndMaps(snap.locals);
    const variables = toVariables(snap.locals, prevLocals);
    const changedNames = variables.filter((v) => v.changed).map((v) => v.name);
    let description: string;
    if (snap.returnValue !== undefined) {
      description = `Return ${displayStr(snap.returnValue)}`;
    } else if (idx === 0) {
      description = `Enter ${snap.fn} (line ${snap.line})`;
    } else if (changedNames.length > 0) {
      description = `Line ${snap.line}: ${changedNames.join(", ")} changed`;
    } else {
      description = `Line ${snap.line} in ${snap.fn}`;
    }
    steps.push({
      stepNumber: idx + 1,
      description,
      codeLineStart: Math.max(1, snap.line),
      codeLineEnd: Math.max(1, snap.line),
      state: {
        arrays,
        hashmaps,
        linkedLists: [],
        trees: [],
        graphs: [],
        matrices,
        stacks: [],
        queues: [],
        variables,
        callStack: snap.callStack?.map((f) => ({
          fn: f.fn,
          line: f.line,
          locals: toVariables(f.locals),
        })),
      },
    });
    prevLocals = new Map(Object.entries(snap.locals).map(([k, v]) => [k, JSON.stringify(v)]));
  });

  if (run.error) {
    const firstLine = run.error.split("\n").filter((l) => l.trim()).pop() ?? run.error;
    steps.push({
      stepNumber: steps.length + 1,
      description: `Error: ${firstLine.slice(0, 200)}`,
      codeLineStart: 1,
      codeLineEnd: 1,
      state: {
        arrays: [], hashmaps: [], linkedLists: [], trees: [], graphs: [],
        matrices: [], stacks: [], queues: [], variables: [],
      },
    });
  }

  return {
    pattern: "Traced execution",
    patternExplanation:
      `Recorded by actually running your ${language === "python" ? "Python" : "Java"} code — every step is a real execution state.`,
    intuition: run.stdout.trim()
      ? `Program output:\n${run.stdout.trim().slice(0, 500)}`
      : "Step through the real execution, frame by frame.",
    complexity: {
      time: "—",
      space: "—",
      explanation: "Open the Complexity Lab to measure this empirically across input sizes.",
    },
    keyInsights: [
      `Entry point: ${run.entryName || "(auto-detected)"}`,
      `${run.totalSteps} execution steps recorded${deduped.length > sampled.length ? ` (showing ${sampled.length} evenly sampled)` : ""}`,
    ],
    commonMistakes: [],
    edgeCases: [],
    memoryHook: "Real execution, real steps.",
    code,
    javaCode: language === "java" ? code : "",
    cppCode: "",
    similarProblems: [],
    dryRun: steps,
  };
}
