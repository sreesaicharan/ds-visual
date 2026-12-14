/**
 * Unified real-execution tracing: Python runs in a Pyodide worker with
 * sys.settrace; Java runs in the subset interpreter (javaInterp.ts).
 * Both emit identical TraceSnapshotRaw streams for traceResult.ts.
 */
import type {
  TraceRunRequest,
  TraceRunResult,
  TraceSnapshotRaw,
  TraceValue,
} from "./traceTypes";

export type { TraceLanguage, TraceRunRequest, TraceRunResult, TraceSnapshotRaw, TraceValue } from "./traceTypes";

let worker: Worker | null = null;
let workerReady: Promise<void> | null = null;
let nextId = 1;
const pending = new Map<
  number,
  { resolve: (v: unknown) => void; reject: (e: Error) => void }
>();

function ensureWorker(): Promise<void> {
  if (!worker) {
    worker = new Worker(new URL("./traceWorker.ts", import.meta.url), { type: "classic" });
    worker.onmessage = (e: MessageEvent) => {
      const data = e.data as { id?: number; type?: string; result?: unknown; results?: unknown; message?: string };
      if (data.type === "ready") return;
      if (data.type === "error" && data.id === undefined) {
        // Runtime load failure before any request.
        rejectAllPending(new Error(data.message ?? "Python runtime failed to load"));
        workerReady = Promise.reject(new Error(data.message ?? "Python runtime failed to load"));
        return;
      }
      if (data.id === undefined) return;
      const entry = pending.get(data.id);
      if (!entry) return;
      pending.delete(data.id);
      if (data.type === "error") entry.reject(new Error(data.message ?? "Trace worker error"));
      else entry.resolve(data.type === "benchResult" ? data.results : data.result);
    };
    worker.onerror = (e) => {
      rejectAllPending(e instanceof ErrorEvent ? new Error(e.message) : new Error("Trace worker crashed"));
    };
  }
  if (!workerReady) {
    workerReady = new Promise<void>((resolve, reject) => {
      const onReady = (e: MessageEvent) => {
        if ((e.data as { type?: string }).type === "ready") {
          worker?.removeEventListener("message", onReady);
          resolve();
        }
      };
      const onErr = (e: MessageEvent) => {
        const d = e.data as { id?: number; type?: string; message?: string };
        if (d.type === "error" && d.id === undefined) {
          worker?.removeEventListener("message", onReady);
          reject(new Error(d.message ?? "Python runtime failed to load"));
        }
      };
      worker?.addEventListener("message", onReady);
      worker?.addEventListener("message", onErr);
    });
  }
  return workerReady;
}

function rejectAllPending(err: Error): void {
  for (const [, entry] of pending) entry.reject(err);
  pending.clear();
}

function callWorker<T>(message: Record<string, unknown>): Promise<T> {
  return ensureWorker().then(
    () =>
      new Promise<T>((resolve, reject) => {
        const id = nextId++;
        pending.set(id, { resolve: (v) => resolve(v as T), reject });
        worker?.postMessage({ id, ...message });
      }),
  );
}

interface PythonTraceResponse {
  snapshots: TraceSnapshotRaw[];
  stdout: string;
  error?: string | null;
  returnValue?: TraceValue;
  totalSteps: number;
  entryName: string;
}

export async function runPythonTrace(req: TraceRunRequest): Promise<TraceRunResult> {
  const result = await callWorker<PythonTraceResponse>({
    type: "trace",
    code: req.code,
    functionName: req.functionName ?? "",
    argsJson: JSON.stringify(req.args ?? null),
    stdin: req.stdin ?? "",
    maxSnapshots: req.maxSteps ?? 5000,
    stepLimit: 200_000,
  });
  return {
    snapshots: result.snapshots ?? [],
    stdout: result.stdout ?? "",
    error: result.error ?? undefined,
    returnValue: result.returnValue,
    totalSteps: result.totalSteps ?? 0,
    entryName: result.entryName ?? "",
  };
}

export async function runTrace(req: TraceRunRequest): Promise<TraceRunResult> {
  if (req.language === "python") return runPythonTrace(req);
  const { runJavaTrace } = await import("./javaInterp");
  return runJavaTrace(req);
}

export interface BenchPoint {
  steps: number;
  ms: number;
  error?: string;
}

/** Empirical complexity bench: run the entry function once per case. */
export async function benchTrace(
  language: TraceRunRequest["language"],
  code: string,
  functionName: string,
  cases: unknown[],
): Promise<BenchPoint[]> {
  if (language === "python") {
    const results = await callWorker<Array<{ steps: number; ms: number; error?: string | null }>>({
      type: "bench",
      code,
      functionName,
      casesJson: JSON.stringify(cases),
      stdin: "",
    });
    return results.map((r) => ({ steps: r.steps, ms: r.ms, error: r.error ?? undefined }));
  }
  const { runJavaTrace } = await import("./javaInterp");
  const out: BenchPoint[] = [];
  for (const args of cases) {
    const started = performance.now();
    const r = runJavaTrace({
      language: "java",
      code,
      functionName,
      args,
      record: false,
      maxSteps: 5_000_000,
    });
    out.push({ steps: r.totalSteps, ms: Math.round((performance.now() - started) * 100) / 100, error: r.error });
  }
  return out;
}
