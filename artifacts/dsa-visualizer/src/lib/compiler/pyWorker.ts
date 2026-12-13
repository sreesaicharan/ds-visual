// Pyodide worker (classic worker — loaded via importScripts).
// Protocol:
//   in:  { type: "run", code: string, stdin: string }
//   out: { type: "ready" }
//        { type: "stdout" | "stderr", text: string }
//        { type: "done", ms: number }
//        { type: "error", message: string, line?: number }

declare function importScripts(...urls: string[]): void;
declare const loadPyodide: (options: { indexURL: string }) => Promise<PyodideLike>;

interface PyodideLike {
  setStdout: (options: { batched: (s: string) => void }) => void;
  setStderr: (options: { batched: (s: string) => void }) => void;
  setStdin: (options: { stdin: ((() => number | null) | null) }) => void;
  runPythonAsync: (code: string) => Promise<unknown>;
}

const PYODIDE_VERSION = "0.29.3";
const PYODIDE_BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;
const OUTPUT_CAP = 200 * 1024;

type OutKind = "stdout" | "stderr";
interface PendingChunk {
  kind: OutKind;
  text: string;
}

let pyodide: PyodideLike | null = null;
let pending: PendingChunk[] = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
let emitted = 0;
let truncated = false;

function post(message: unknown): void {
  self.postMessage(message);
}

function flush(): void {
  flushTimer = null;
  if (pending.length === 0) return;
  let kind = pending[0].kind;
  let buf = pending[0].text;
  for (let i = 1; i < pending.length; i++) {
    const chunk = pending[i];
    if (chunk.kind === kind) {
      buf += chunk.text;
    } else {
      post({ type: kind, text: buf });
      kind = chunk.kind;
      buf = chunk.text;
    }
  }
  post({ type: kind, text: buf });
  pending = [];
}

function scheduleFlush(): void {
  if (flushTimer === null) flushTimer = setTimeout(flush, 16);
}

function emit(kind: OutKind, text: string): void {
  if (!text) return;
  if (emitted >= OUTPUT_CAP) {
    if (!truncated) {
      truncated = true;
      pending.push({ kind: "stderr", text: "[output truncated]\n" });
      scheduleFlush();
    }
    return;
  }
  let chunk = text;
  if (emitted + chunk.length > OUTPUT_CAP) {
    chunk = chunk.slice(0, OUTPUT_CAP - emitted);
    truncated = true;
  }
  emitted += chunk.length;
  pending.push({ kind, text: chunk });
  scheduleFlush();
}

importScripts(`${PYODIDE_BASE}pyodide.js`);

loadPyodide({ indexURL: PYODIDE_BASE })
  .then((py) => {
    pyodide = py;
    py.setStdout({ batched: (s: string) => emit("stdout", s) });
    py.setStderr({ batched: (s: string) => emit("stderr", s) });
    post({ type: "ready" });
  })
  .catch((err: unknown) => {
    post({
      type: "error",
      message: `Failed to load the Python runtime: ${err instanceof Error ? err.message : String(err)}`,
    });
  });

self.onmessage = async (event: MessageEvent) => {
  const data = event.data as { type?: string; code?: string; stdin?: string } | undefined;
  if (!data || data.type !== "run" || !pyodide) return;

  pending = [];
  emitted = 0;
  truncated = false;

  // Pre-feed stdin lines to input(); EOF (null) once exhausted → EOFError.
  const stdinText = data.stdin ?? "";
  const feed = stdinText === "" || stdinText.endsWith("\n") ? stdinText : stdinText + "\n";
  const bytes = new TextEncoder().encode(feed);
  let pos = 0;
  pyodide.setStdin({
    stdin: () => (pos < bytes.length ? bytes[pos++] : null),
  });

  const started = performance.now();
  try {
    await pyodide.runPythonAsync(data.code ?? "");
    flush();
    post({ type: "done", ms: Math.round(performance.now() - started) });
  } catch (err) {
    flush();
    const message = err instanceof Error ? err.message : String(err);
    let line: number | undefined;
    const re = /File "<exec>", line (\d+)/g;
    let match: RegExpExecArray | null;
    while ((match = re.exec(message)) !== null) {
      line = Number(match[1]);
    }
    post({ type: "error", message, line });
  } finally {
    try {
      pyodide.setStdin({ stdin: null });
    } catch {
      // No-op: stdin is re-set on the next run.
    }
  }
};
