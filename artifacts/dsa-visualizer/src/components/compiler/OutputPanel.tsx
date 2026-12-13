import { useEffect, useRef, useState } from "react";
import type { OutputChunk, PythonStatus } from "../../lib/compiler/usePython";
import "./OutputPanel.css";

interface Props {
  lines: OutputChunk[];
  stdin: string;
  onStdinChange: (value: string) => void;
  status: PythonStatus;
  errorLine?: number;
  lastMs?: number;
}

type Tab = "output" | "input";

export function OutputPanel({ lines, stdin, onStdinChange, status, errorLine, lastMs }: Props) {
  const [tab, setTab] = useState<Tab>("output");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, tab]);

  return (
    <div className="op-root">
      <div className="op-tabs" role="tablist" aria-label="Output and input">
        <button
          role="tab"
          aria-selected={tab === "output"}
          className={`op-tab${tab === "output" ? " op-tab-active" : ""}`}
          onClick={() => setTab("output")}
        >
          Output
        </button>
        <button
          role="tab"
          aria-selected={tab === "input"}
          className={`op-tab${tab === "input" ? " op-tab-active" : ""}`}
          onClick={() => setTab("input")}
        >
          Input
        </button>
        <span className="op-meta">
          {errorLine !== undefined && <span className="op-line-chip">line {errorLine}</span>}
          {lastMs !== undefined && status === "ready" && <span>{lastMs}ms</span>}
        </span>
      </div>

      {tab === "output" ? (
        <div ref={scrollRef} className="op-scroll" aria-live="polite">
          {lines.length === 0 ? (
            <p className="op-empty">
              {status === "running"
                ? "Running… output will stream here."
                : "Nothing yet — write some Python and hit Run (Ctrl+Enter)."}
            </p>
          ) : (
            lines.map((line) => (
              <div key={line.id} className={`op-line op-${line.kind}`}>
                {line.text}
              </div>
            ))
          )}
        </div>
      ) : (
        <div className="op-input-wrap">
          <textarea
            className="op-stdin"
            value={stdin}
            onChange={(e) => onStdinChange(e.target.value)}
            spellCheck={false}
            aria-label="Standard input lines for input() calls"
            placeholder={"stdin — one line per input() call, e.g.\nWorld\n42"}
          />
          <p className="op-input-hint">
            Lines are fed to <code>input()</code> in order. When they run out, <code>input()</code> raises{" "}
            <code>EOFError</code> instead of hanging.
          </p>
        </div>
      )}
    </div>
  );
}
