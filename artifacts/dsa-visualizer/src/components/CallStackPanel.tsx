import type { TraceFrame } from "../lib/ai/types";

/**
 * Live call stack for traced steps (recursion / nested calls).
 * Innermost frame is shown first. Hidden by the caller when depth < 2.
 */
export function CallStackPanel({ frames }: { frames: TraceFrame[] }) {
  if (frames.length < 2) return null;
  const ordered = [...frames].reverse();
  return (
    <div
      className="border px-3 py-2 w-full"
      style={{ borderColor: "var(--line)", background: "var(--elevated)", borderRadius: 10 }}
      aria-label="Call stack"
    >
      <p
        className="font-mono uppercase tracking-[0.25em] mb-1.5"
        style={{ color: "var(--dim)", fontSize: 9 }}
      >
        call stack · {frames.length} frames
      </p>
      <div className="flex flex-col gap-1">
        {ordered.map((frame, i) => (
          <div key={`${frame.fn}-${frame.line}-${i}`} className="flex items-baseline gap-2 min-w-0">
            <span
              className="font-mono flex-shrink-0"
              style={{ color: i === 0 ? "var(--acid)" : "var(--dim)", fontSize: 10 }}
            >
              {String(frames.length - i).padStart(2, "0")}
            </span>
            <span className="font-mono text-[11px] font-bold flex-shrink-0" style={{ color: "var(--fg)" }}>
              {frame.fn}
              <span style={{ color: "var(--dim)", fontWeight: 400 }}>:{frame.line}</span>
            </span>
            <span className="font-mono text-[10px] truncate" style={{ color: "var(--dim)" }}>
              {frame.locals
                .slice(0, 6)
                .map((l) => `${l.name}=${String(l.value ?? "null").slice(0, 24)}`)
                .join("  ")}
              {frame.locals.length > 6 ? "  …" : ""}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
