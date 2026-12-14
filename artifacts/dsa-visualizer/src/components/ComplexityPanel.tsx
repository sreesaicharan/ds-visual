import { useMemo } from "react";
import { useReducedMotion } from "framer-motion";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowLeftRight, RotateCcw } from "lucide-react";
import { parseBigO, bigOCurve, SEVERITY_COLORS, type BigOCurve } from "../lib/bigO";
import type { Complexity } from "../lib/ai/types";
import { tint } from "../lib/motion";

interface Props {
  /** Absent on older sessions → friendly empty state. */
  complexity?: Complexity;
  /** 1-based current step for the progress line. */
  stepNumber: number;
  stepTotal: number;
  /** Phase 8B: when both are set, both curves draw in their approach colors. */
  bruteTime?: string;
  optimalTime?: string;
  /** Phase 8B: opens the compare dialog (rendered only when both approaches exist). */
  onCompare?: () => void;
  /** Empty-state action (go re-analyze the problem). */
  onReanalyze?: () => void;
}

const CURVES: Array<{ key: BigOCurve; label: string; value: (n: number) => number }> = [
  { key: "n", label: "n", value: (n) => n },
  { key: "nlogn", label: "n log n", value: (n) => (n <= 1 ? 0 : n * Math.log2(n)) },
  { key: "nsq", label: "n²", value: (n) => n * n },
  { key: "twon", label: "2ⁿ", value: (n) => 2 ** n },
];

const MAX_N = 12;
const Y_CLIP = MAX_N * MAX_N; // clip so n² doesn't flatten the others

function CurveTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color?: string }>;
  label?: number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="font-mono text-[11px] px-2.5 py-2 rounded-lg border"
      style={{ background: "var(--surface)", borderColor: "var(--line-strong)", color: "var(--fg)" }}
    >
      <div style={{ color: "var(--dim)" }}>n = {label}</div>
      {payload.map((p) => (
        <div key={p.name}>
          <span style={{ color: p.color ?? "var(--dim)" }}>{p.name}</span>: {Math.round(p.value).toLocaleString()}
        </div>
      ))}
    </div>
  );
}

export function ComplexityPanel({
  complexity,
  stepNumber,
  stepTotal,
  bruteTime,
  optimalTime,
  onCompare,
  onReanalyze,
}: Props) {
  const reducedMotion = useReducedMotion();

  const chartData = useMemo(
    () =>
      Array.from({ length: MAX_N + 1 }, (_, n) => {
        const row: Record<string, number> = { n };
        for (const curve of CURVES) row[curve.key] = Math.min(curve.value(n), Y_CLIP);
        return row;
      }),
    [],
  );

  const pct = stepTotal > 0 ? Math.round((stepNumber / stepTotal) * 100) : 0;
  const dual = Boolean(bruteTime && optimalTime);
  const bruteCurve = dual ? bigOCurve(bruteTime) : null;
  const optimalCurve = dual ? bigOCurve(optimalTime) : null;
  const activeCurve = !dual && complexity ? bigOCurve(complexity.time) : null;
  const activeColor = complexity ? SEVERITY_COLORS[parseBigO(complexity.time)] : "var(--dim)";

  if (!complexity) {
    return (
      <div className="flex flex-col gap-3">
        <div
          className="border border-dashed rounded-xl px-4 py-5 text-center"
          style={{ borderColor: "var(--line-strong)" }}
        >
          <p className="font-mono text-xs" style={{ color: "var(--fg)" }}>
            No complexity breakdown for this session.
          </p>
          <p className="font-mono text-[11px] mt-1" style={{ color: "var(--dim)" }}>
            This trace was generated before complexity insights were added.
          </p>
          {onReanalyze && (
            <button
              onClick={onReanalyze}
              className="mt-3 inline-flex items-center gap-1.5 font-mono text-[11px] px-3 py-1.5 border rounded-lg transition-colors hover:border-line-strong"
              style={{ borderColor: "var(--line)", color: "var(--fg)" }}
            >
              <RotateCcw size={11} aria-hidden="true" />
              Re-analyze to see complexity
            </button>
          )}
        </div>
      </div>
    );
  }

  const timeWhy = complexity.timeWhy ?? complexity.explanation;
  const spaceWhy = complexity.spaceWhy ?? "";

  return (
    <div className="flex flex-col gap-3">
      {/* Progress line */}
      <div>
        <p className="font-mono text-[11px]" style={{ color: "var(--dim)" }}>
          step {stepNumber} of {stepTotal} · {pct}%
        </p>
        <div className="mt-1 h-[3px] rounded-full" style={{ background: "var(--line)" }}>
          <div
            className="h-full rounded-full transition-[width] duration-200"
            style={{ width: `${pct}%`, background: "var(--acid)" }}
          />
        </div>
      </div>

      {/* Time / Space cards */}
      <div className="grid grid-cols-2 gap-2">
        <div className="panel p-3">
          <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
            Time
          </p>
          <p className="font-mono text-lg font-bold leading-tight mt-1" style={{ color: SEVERITY_COLORS[parseBigO(complexity.time)] }}>
            {complexity.time}
          </p>
          {timeWhy && (
            <p className="text-[11px] leading-snug mt-1" style={{ color: "var(--dim)" }}>
              {timeWhy}
            </p>
          )}
        </div>
        <div className="panel p-3">
          <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
            Space
          </p>
          <p className="font-mono text-lg font-bold leading-tight mt-1" style={{ color: SEVERITY_COLORS[parseBigO(complexity.space)] }}>
            {complexity.space}
          </p>
          {spaceWhy && (
            <p className="text-[11px] leading-snug mt-1" style={{ color: "var(--dim)" }}>
              {spaceWhy}
            </p>
          )}
        </div>
      </div>

      {/* Growth curves */}
      <div className="panel p-3">
        <div className="flex items-center justify-between mb-1">
          <p className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
            Growth curves
          </p>
          {dual && onCompare && (
            <button
              onClick={onCompare}
              className="inline-flex items-center gap-1 font-mono text-[11px] border px-2 py-1 rounded-lg transition-colors hover:border-line-strong"
              style={{ borderColor: "var(--line)", color: "var(--fg)" }}
            >
              <ArrowLeftRight size={11} aria-hidden="true" />
              Compare
            </button>
          )}
        </div>
        <div style={{ width: "100%", height: 176 }}>
          <ResponsiveContainer>
            <LineChart data={chartData} margin={{ top: 8, right: 6, bottom: 18, left: 0 }}>
              <CartesianGrid stroke="var(--line)" vertical={false} />
              <XAxis
                dataKey="n"
                type="number"
                domain={[0, MAX_N]}
                ticks={[0, 3, 6, 9, 12]}
                tick={{ fill: "var(--dim)", fontSize: 10, fontFamily: "var(--app-font-mono)" }}
                axisLine={{ stroke: "var(--line)" }}
                tickLine={false}
                label={{
                  value: "input size n",
                  position: "insideBottom",
                  offset: -12,
                  fill: "var(--dim)",
                  fontSize: 10,
                  fontFamily: "var(--app-font-mono)",
                }}
              />
              <YAxis
                domain={[0, Y_CLIP]}
                width={36}
                tick={{ fill: "var(--dim)", fontSize: 10, fontFamily: "var(--app-font-mono)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CurveTooltip />} cursor={{ stroke: "var(--line-strong)" }} />
              {CURVES.map((curve) => {
                let stroke = tint("--fg", 0.22);
                let width = 1;
                if (dual) {
                  if (curve.key === bruteCurve) {
                    stroke = "var(--brute)";
                    width = 2.5;
                  }
                  if (curve.key === optimalCurve) {
                    stroke = "var(--acid)";
                    width = 2.5;
                  }
                } else if (curve.key === activeCurve) {
                  stroke = activeColor;
                  width = 3;
                }
                return (
                  <Line
                    key={curve.key}
                    type="monotone"
                    dataKey={curve.key}
                    name={curve.label}
                    stroke={stroke}
                    strokeWidth={width}
                    dot={false}
                    isAnimationActive={!reducedMotion}
                  />
                );
              })}
            </LineChart>
          </ResponsiveContainer>
        </div>

        {dual ? (
          <div className="flex flex-col gap-1 mt-1 font-mono text-[11px]">
            <span style={{ color: "var(--brute)" }}>— brute force · {bruteTime}</span>
            <span style={{ color: "var(--acid)" }}>— optimal · {optimalTime}</span>
          </div>
        ) : (
          <p className="font-mono text-[10px] mt-1" style={{ color: "var(--dim)" }}>
            highlighted curve: {complexity.time}
          </p>
        )}
      </div>
    </div>
  );
}
