import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { ArrowRight, Check, FlaskConical, GraduationCap, Timer } from "lucide-react";
import { AppHeader } from "../components/layout/AppHeader";
import { useHistory } from "../hooks/useHistory";
import { computeStats } from "../hooks/useStats";
import { EXAMPLES, type ExampleDef } from "./AnalyzePage";

interface Props {
  onLoadExample: (example: ExampleDef) => void;
}

const CURRICULUM: Array<{ label: string; tag: string; blurb: string }> = [
  { label: "Arrays", tag: "Array", blurb: "Linear scans, prefix thinking, in-place tricks" },
  { label: "Hashing", tag: "HashMap", blurb: "Trade space for O(1) lookups" },
  { label: "Two Pointers", tag: "Two Pointers", blurb: "Converging and same-direction pointers" },
  { label: "Stacks", tag: "Stack", blurb: "Matching, monotonic stacks, undo" },
  { label: "Linked Lists", tag: "Linked List", blurb: "Pointer surgery, reversal, merging" },
  { label: "Binary Search", tag: "Binary Search", blurb: "Halving the search space every step" },
  { label: "Trees", tag: "Tree", blurb: "Traversals, depth, ancestors, recursion" },
  { label: "Graphs", tag: "Graph", blurb: "Grids, islands, flood fill, components" },
  { label: "Matrices", tag: "Matrix", blurb: "2D grids and in-place rotation" },
  { label: "Dynamic Programming", tag: "Dynamic Programming", blurb: "Optimal substructure, memoization" },
];

function firstLine(text: string): string {
  return text.split("\n")[0].trim();
}

function dayOfYear(d: Date): number {
  const start = new Date(d.getFullYear(), 0, 0);
  return Math.floor((d.getTime() - start.getTime()) / 86_400_000);
}

function useMidnightCountdown(): string {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const d = new Date(now);
  const midnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
  const left = Math.max(0, midnight - now);
  const h = Math.floor(left / 3_600_000);
  const m = Math.floor((left % 3_600_000) / 60_000);
  const s = Math.floor((left % 60_000) / 1000);
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function LearnPage({ onLoadExample }: Props) {
  const { history } = useHistory();
  const stats = computeStats(history);
  const [, navigate] = useLocation();
  const countdown = useMidnightCountdown();

  const titles = new Set(
    history.flatMap((e) => [e.problemTitle, e.problemText ? firstLine(e.problemText) : ""]),
  );
  const isDone = (ex: ExampleDef) => titles.has(ex.name) || titles.has(firstLine(ex.text));
  const doneCount = EXAMPLES.filter(isDone).length;
  const overallPct = Math.round((doneCount / EXAMPLES.length) * 100);

  const today = new Date();
  const daily = EXAMPLES[dayOfYear(today) % EXAMPLES.length];
  const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
  const dailyDone = history.some(
    (e) =>
      e.timestamp >= startOfToday &&
      (e.problemTitle === daily.name ||
        e.problemTitle === firstLine(daily.text) ||
        (e.problemText ? firstLine(e.problemText) : "") === firstLine(daily.text)),
  );

  return (
    <div className="min-h-screen flex flex-col dot-grid grain" style={{ background: "var(--ink)" }}>
      <AppHeader streak={stats.streak} />
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-6 sm:py-10 gap-5">
        <div className="w-full max-w-4xl flex flex-col gap-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: "var(--dim)" }}>
              <GraduationCap size={14} style={{ color: "var(--acid)" }} /> $ dsa-trace --learn
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold leading-[1.05] tracking-tight mb-2" style={{ color: "var(--fg)" }}>
              Learn the patterns, in order.
            </h1>
            <p className="text-sm leading-relaxed max-w-2xl" style={{ color: "var(--dim)" }}>
              DSA is ~10 patterns wearing different costumes. Work the path top to bottom — each
              problem you analyze here counts toward your mastery and your streak.
            </p>
          </div>

          {/* Daily challenge */}
          <section
            className="panel p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4"
            style={{ borderColor: "var(--acid)", borderWidth: 1 }}
            aria-label="Daily challenge"
          >
            <div className="flex-1 min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] mb-1.5" style={{ color: "var(--acid)" }}>
                Daily challenge
              </p>
              <h2 className="text-xl font-bold" style={{ color: "var(--fg)" }}>{daily.name}</h2>
              <p className="font-mono text-xs mt-1" style={{ color: "var(--dim)" }}>
                {daily.tag} · {daily.difficulty}
                {dailyDone && (
                  <span className="ml-2 inline-flex items-center gap-1" style={{ color: "var(--ok)" }}>
                    <Check size={12} /> done today
                  </span>
                )}
              </p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <span className="font-mono text-xs flex items-center gap-1.5" style={{ color: "var(--dim)" }} aria-label={`New challenge in ${countdown}`}>
                <Timer size={12} /> {countdown}
              </span>
              <button
                type="button"
                onClick={() => onLoadExample(daily)}
                className="flex items-center gap-2 font-mono text-xs px-4 py-2.5 border rounded-lg font-bold transition-all hover:brightness-110"
                style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
              >
                {dailyDone ? "PRACTICE AGAIN" : "ANALYZE →"}
              </button>
            </div>
          </section>

          {/* Overall progress */}
          <div className="panel p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                path progress
              </span>
              <span className="font-mono text-xs" style={{ color: "var(--fg)" }}>
                {doneCount}/{EXAMPLES.length} · {overallPct}%
              </span>
            </div>
            <div className="h-2 rounded-full overflow-hidden" style={{ background: "var(--elevated)" }} role="progressbar" aria-valuenow={overallPct} aria-valuemin={0} aria-valuemax={100} aria-label="Curriculum progress">
              <div className="h-full transition-all" style={{ width: `${overallPct}%`, background: "var(--acid)" }} />
            </div>
          </div>

          {/* Curriculum */}
          <div className="flex flex-col gap-3">
            {CURRICULUM.map((stage, idx) => {
              const examples = EXAMPLES.filter((e) => e.tag === stage.tag);
              const done = examples.filter(isDone).length;
              return (
                <section key={stage.tag} className="panel p-4" aria-label={stage.label}>
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <div className="min-w-0">
                      <h3 className="font-bold text-sm" style={{ color: "var(--fg)" }}>
                        <span className="font-mono text-xs mr-2" style={{ color: "var(--acid)" }}>
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        {stage.label}
                      </h3>
                      <p className="font-mono text-[11px] mt-0.5" style={{ color: "var(--dim)" }}>{stage.blurb}</p>
                    </div>
                    <span className="font-mono text-[11px] flex-shrink-0" style={{ color: "var(--dim)" }}>
                      {done}/{examples.length}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {examples.map((ex) => {
                      const doneEx = isDone(ex);
                      return (
                        <button
                          key={ex.name}
                          type="button"
                          onClick={() => onLoadExample(ex)}
                          className="flex items-center gap-2 font-mono text-xs px-3 py-1.5 border rounded-lg transition-colors hover:border-line-strong"
                          style={{
                            borderColor: doneEx ? "var(--ok)" : "var(--line)",
                            color: doneEx ? "var(--ok)" : "var(--fg)",
                            background: "var(--surface)",
                          }}
                          aria-label={`Analyze ${ex.name}${doneEx ? " (completed)" : ""}`}
                        >
                          {doneEx ? <Check size={12} /> : <ArrowRight size={12} style={{ color: "var(--dim)" }} />}
                          {ex.name}
                          <span style={{ color: "var(--dim)" }}>· {ex.difficulty}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Lab teaser */}
          <button
            type="button"
            onClick={() => navigate("/lab")}
            className="panel p-4 flex items-center gap-3 text-left transition-colors hover:border-line-strong"
            aria-label="Open the complexity lab"
          >
            <FlaskConical size={18} style={{ color: "var(--acid)" }} />
            <span className="flex-1 min-w-0">
              <span className="block font-bold text-sm" style={{ color: "var(--fg)" }}>Complexity Lab</span>
              <span className="block font-mono text-[11px] mt-0.5" style={{ color: "var(--dim)" }}>
                Measure real growth curves for brute vs optimal — Python and Java.
              </span>
            </span>
            <ArrowRight size={14} style={{ color: "var(--dim)" }} />
          </button>
        </div>
      </main>
    </div>
  );
}
