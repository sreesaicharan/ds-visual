import { useCallback, useEffect, useRef, useState } from "react";

export type PythonStatus = "loading" | "ready" | "running" | "error";

export interface OutputChunk {
  id: number;
  kind: "stdout" | "stderr" | "system";
  text: string;
}

export type RunOutcome =
  | { kind: "finished"; ms: number }
  | { kind: "error"; line?: number }
  | { kind: "stopped" }
  | { kind: "timeout" };

const RUN_TIMEOUT_MS = 10_000;
const MAX_CHUNKS = 2000;

function createWorker(): Worker {
  return new Worker(new URL("./pyWorker.ts", import.meta.url), { type: "classic" });
}

/**
 * Manages the Pyodide worker lifecycle. Stop (or the 10s timeout) terminates
 * the worker and spawns a fresh one — the only reliable way to halt an
 * infinite loop in a worker. Pyodide is HTTP-cached, so respawn is fast.
 */
export function usePython() {
  const [status, setStatus] = useState<PythonStatus>("loading");
  const [output, setOutput] = useState<OutputChunk[]>([]);
  const [lastMs, setLastMs] = useState<number | undefined>(undefined);
  const [errorLine, setErrorLine] = useState<number | undefined>(undefined);
  const [outcome, setOutcome] = useState<RunOutcome | undefined>(undefined);

  const workerRef = useRef<Worker | null>(null);
  const statusRef = useRef<PythonStatus>("loading");
  const timeoutRef = useRef<number | undefined>(undefined);
  const idRef = useRef(0);

  const setStatusBoth = useCallback((next: PythonStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  const push = useCallback((kind: OutputChunk["kind"], text: string) => {
    const chunk: OutputChunk = { id: ++idRef.current, kind, text };
    setOutput((prev) => (prev.length >= MAX_CHUNKS ? [...prev.slice(-MAX_CHUNKS + 1), chunk] : [...prev, chunk]));
  }, []);

  const clearTimer = useCallback(() => {
    if (timeoutRef.current !== undefined) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = undefined;
    }
  }, []);

  const spawn = useCallback(() => {
    const worker = createWorker();
    workerRef.current = worker;
    setStatusBoth("loading");

    worker.onmessage = (event: MessageEvent) => {
      const msg = event.data as
        | { type: "ready" }
        | { type: "stdout" | "stderr"; text: string }
        | { type: "done"; ms: number }
        | { type: "error"; message: string; line?: number }
        | undefined;
      if (!msg) return;
      switch (msg.type) {
        case "ready":
          if (statusRef.current === "loading") setStatusBoth("ready");
          break;
        case "stdout":
        case "stderr":
          push(msg.type, msg.text);
          break;
        case "done":
          clearTimer();
          setLastMs(msg.ms);
          setOutcome({ kind: "finished", ms: msg.ms });
          setStatusBoth("ready");
          break;
        case "error":
          clearTimer();
          if (statusRef.current === "running") {
            setStatusBoth("ready");
            setErrorLine(msg.line);
            setOutcome({ kind: "error", line: msg.line });
            push("stderr", msg.message);
          } else {
            setStatusBoth("error");
            push("stderr", msg.message);
          }
          break;
      }
    };

    worker.onerror = () => {
      clearTimer();
      setStatusBoth("error");
      push("stderr", "The Python worker failed to start. Reload the page and try again.");
    };
  }, [clearTimer, push, setStatusBoth]);

  useEffect(() => {
    spawn();
    return () => {
      clearTimer();
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, [spawn, clearTimer]);

  const stop = useCallback(
    (reason: "manual" | "timeout" = "manual") => {
      clearTimer();
      workerRef.current?.terminate();
      workerRef.current = null;
      setOutcome(reason === "timeout" ? { kind: "timeout" } : { kind: "stopped" });
      push(
        "system",
        reason === "timeout"
          ? `— timed out after ${RUN_TIMEOUT_MS / 1000}s; worker restarted`
          : "— stopped; worker restarted",
      );
      spawn();
    },
    [clearTimer, push, spawn],
  );

  const run = useCallback(
    (code: string, stdin: string) => {
      const worker = workerRef.current;
      if (!worker || statusRef.current !== "ready") return;
      setLastMs(undefined);
      setErrorLine(undefined);
      setOutcome(undefined);
      setStatusBoth("running");
      worker.postMessage({ type: "run", code, stdin });
      timeoutRef.current = window.setTimeout(() => stop("timeout"), RUN_TIMEOUT_MS);
    },
    [setStatusBoth, stop],
  );

  const clearOutput = useCallback(() => {
    setOutput([]);
    setLastMs(undefined);
    setErrorLine(undefined);
    setOutcome(undefined);
  }, []);

  const clearErrorLine = useCallback(() => {
    setErrorLine(undefined);
  }, []);

  /** Respawn the worker (used by the load-failure Retry button). */
  const retry = useCallback(() => {
    clearTimer();
    workerRef.current?.terminate();
    workerRef.current = null;
    spawn();
  }, [clearTimer, spawn]);

  return { status, output, lastMs, errorLine, outcome, run, stop, clearOutput, clearErrorLine, retry };
}
