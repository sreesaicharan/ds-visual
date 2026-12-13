import { useEffect, useState } from "react";
import { Link } from "wouter";
import { ArrowLeft, Eraser, Play, RotateCcw, Square } from "lucide-react";
import { CodeEditor } from "../components/compiler/CodeEditor";
import { OutputPanel } from "../components/compiler/OutputPanel";
import { usePython, type PythonStatus } from "../lib/compiler/usePython";
import "./CompilerPage.css";

const STARTER_CODE = `# In-browser Python — runs entirely in your browser (Pyodide).
# Add lines in the Input tab for input(), then hit Run.

name = input("What's your name? ")
print(f"Hello, {name}!")

numbers = [1, 2, 3, 4, 5]
print(f"sum({numbers}) = {sum(numbers)}")
`;

const CODE_STORAGE_KEY = "dsa-trace:compiler-code";

function loadSavedCode(): string {
  try {
    return localStorage.getItem(CODE_STORAGE_KEY) ?? STARTER_CODE;
  } catch {
    return STARTER_CODE;
  }
}

const STATUS_LABEL: Record<PythonStatus, string> = {
  loading: "Loading Python…",
  ready: "Ready",
  running: "Running…",
  error: "Worker error",
};

const STATUS_COLOR: Record<PythonStatus, string> = {
  loading: "var(--dim)",
  ready: "var(--ok)",
  running: "var(--signal)",
  error: "var(--bad)",
};

export function CompilerPage() {
  const [code, setCode] = useState(loadSavedCode);
  const [stdin, setStdin] = useState("World\n");
  const { status, output, lastMs, errorLine, run, stop, clearOutput } = usePython();

  // Debounced autosave (best-effort).
  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        localStorage.setItem(CODE_STORAGE_KEY, code);
      } catch {
        // Storage unavailable/quota — editing still works.
      }
    }, 400);
    return () => window.clearTimeout(id);
  }, [code]);

  const running = status === "running";
  const runDisabled = status === "loading" || status === "error";

  function handleRunToggle() {
    if (running) stop("manual");
    else run(code, stdin);
  }

  function handleReset() {
    setCode(STARTER_CODE);
  }

  function renderRunButton(className: string) {
    return (
      <button
        onClick={handleRunToggle}
        disabled={!running && runDisabled}
        className={`compiler-run ${className}`}
        style={{
          background: running ? "var(--bad)" : "var(--acid)",
          color: running ? "var(--ink)" : "var(--ink)",
          opacity: !running && runDisabled ? 0.45 : 1,
        }}
        title={running ? "Stop execution" : "Run (Ctrl+Enter)"}
      >
        {running ? (
          <>
            <Square size={12} fill="currentColor" /> STOP
          </>
        ) : (
          <>
            <Play size={12} fill="currentColor" /> RUN
          </>
        )}
      </button>
    );
  }

  return (
    <div className="compiler-page">
      {/* ── Toolbar ─────────────────────────────────────────── */}
      <header className="compiler-toolbar">
        <Link
          href="/"
          className="compiler-back"
          title="Back to analyze"
          aria-label="Back to analyze"
        >
          <ArrowLeft size={13} />
          <span className="compiler-back-label">back</span>
        </Link>
        <h1 className="compiler-title">Compiler</h1>
        <span className="compiler-badge">Python · Pyodide 0.29.3</span>

        <span className="compiler-spacer" />

        <span className="compiler-status-chip" role="status">
          <span
            className={`compiler-status-dot${status === "loading" ? " compiler-status-pulse" : ""}`}
            style={{ background: STATUS_COLOR[status] }}
          />
          {STATUS_LABEL[status]}
        </span>

        <button onClick={handleReset} className="compiler-tool-btn" title="Reset to starter code">
          <RotateCcw size={12} /> Reset
        </button>
        <button onClick={clearOutput} className="compiler-tool-btn" title="Clear output">
          <Eraser size={12} /> Clear output
        </button>
        {renderRunButton("compiler-run-toolbar")}
      </header>

      {status === "loading" && (
        <div className="compiler-progress" aria-hidden="true">
          <span />
        </div>
      )}

      {/* ── Main split ──────────────────────────────────────── */}
      <main className="compiler-main">
        <section className="panel compiler-editor-pane" aria-label="Code editor">
          <div className="compiler-pane-head">
            <span>main.py</span>
            <span className="compiler-pane-hint">Ctrl+Enter to run</span>
          </div>
          <CodeEditor value={code} onChange={setCode} onRun={() => run(code, stdin)} />
        </section>

        <aside className="panel compiler-output-pane" aria-label="Output">
          <OutputPanel
            lines={output}
            stdin={stdin}
            onStdinChange={setStdin}
            status={status}
            errorLine={errorLine}
            lastMs={lastMs}
          />
        </aside>
      </main>

      {/* ── Mobile bottom bar ───────────────────────────────── */}
      <div className="compiler-bottombar">{renderRunButton("compiler-run-flex")}</div>
    </div>
  );
}
