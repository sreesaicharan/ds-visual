import { Fragment, useEffect, useRef, useState } from "react";
import { Check, Copy, Eraser } from "lucide-react";
import type { OutputChunk, PythonStatus, RunOutcome } from "../../lib/compiler/usePython";
import "./OutputPanel.css";

interface Props {
  lines: OutputChunk[];
  stdin: string;
  onStdinChange: (value: string) => void;
  status: PythonStatus;
  errorLine?: number;
  lastMs?: number;
  outcome?: RunOutcome;
  onClear: () => void;
  onJumpToLine?: (line: number) => void;
}

type Tab = "output" | "input";

const TRACE_LINE_RE = /File "<exec>", line (\d+)/;

function formatSeconds(ms: number): string {
  return `${(ms / 1000).toFixed(2)}s`;
}

export function OutputPanel({
  lines,
  stdin,
  onStdinChange,
  status,
  errorLine,
  lastMs,
  outcome,
  onClear,
  onJumpToLine,
}: Props) {
  const [tab, setTab] = useState<Tab>("output");
  const [copied, setCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const copyTimerRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, tab]);

  useEffect(
    () => () => {
      if (copyTimerRef.current !== undefined) window.clearTimeout(copyTimerRef.current);
    },
    [],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(lines.map((l) => l.text).join(""));
      setCopied(true);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable (permissions/insecure context) — no-op.
    }
  }

  function renderChunkText(line: OutputChunk) {
    const segments = line.text.split("\n");
    return segments.map((segment, i) => {
      const match = line.kind === "stderr" && onJumpToLine ? TRACE_LINE_RE.exec(segment) : null;
      return (
        <Fragment key={i}>
          {match ? (
            <button
              type="button"
              className="op-trace-line"
              title={`Jump to line ${match[1]} in the editor`}
              onClick={() => onJumpToLine?.(Number(match[1]))}
            >
              {segment}
            </button>
          ) : (
            segment
          )}
          {i < segments.length - 1 ? "\n" : null}
        </Fragment>
      );
    });
  }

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
          <button
            type="button"
            className="op-icon-btn"
            onClick={handleCopy}
            aria-label="Copy output"
            title="Copy output"
          >
            {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="op-icon-btn"
            onClick={onClear}
            aria-label="Clear output"
            title="Clear output"
          >
            <Eraser size={12} aria-hidden="true" />
          </button>
        </span>
      </div>

      {tab === "output" ? (
        <div ref={scrollRef} className="op-scroll" aria-live="polite">
          {lines.length === 0 ? (
            <p className="op-empty">
              {status === "running" ? "Running… output will stream here." : "Run your code to see output here"}
            </p>
          ) : (
            lines.map((line) => (
              <div key={line.id} className={`op-line op-${line.kind}`}>
                {renderChunkText(line)}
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

      <div className="op-footer" role="status">
        {status === "running" ? (
          <span className="op-outcome-run">running…</span>
        ) : status === "loading" ? (
          <span>loading Python…</span>
        ) : outcome?.kind === "finished" ? (
          <span className="op-outcome-ok">✓ finished in {formatSeconds(outcome.ms)}</span>
        ) : outcome?.kind === "error" ? (
          <span className="op-outcome-err">
            ✗ error{outcome.line !== undefined ? ` on line ${outcome.line}` : ""}
          </span>
        ) : outcome?.kind === "stopped" ? (
          <span>■ stopped</span>
        ) : outcome?.kind === "timeout" ? (
          <span className="op-outcome-err">⏱ timed out</span>
        ) : (
          <span>idle</span>
        )}
      </div>
    </div>
  );
}
