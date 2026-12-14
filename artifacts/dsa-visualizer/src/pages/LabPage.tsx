import { useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { FlaskConical, Loader2, Play } from "lucide-react";
import { AppHeader } from "../components/layout/AppHeader";
import { useHistory } from "../hooks/useHistory";
import { computeStats } from "../hooks/useStats";
import {
  LAB_SAMPLES,
  THEORY_LABEL,
  THEORY_VALUE,
  type LabMode,
  type LabSample,
} from "../lib/labSamples";
import { benchTrace, type BenchPoint } from "../lib/traceEngine";
import type { TraceLanguage } from "../lib/traceTypes";

interface BenchRow {
  n: number;
  steps: number;
  ms: number;
  measured: number;
  theory: number;
  error?: string;
}

function LabTooltip({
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
          <span style={{ color: p.color ?? "var(--dim)" }}>{p.name}</span>: {p.value.toFixed(2)}×
        </div>
      ))}
    </div>
  );
}

export function LabPage() {
  const { history } = useHistory();
  const stats = computeStats(history);

  const [sample, setSample] = useState<LabSample>(LAB_SAMPLES[0]);
  const [mode, setMode] = useState<LabMode>("optimal");
  const [lang, setLang] = useState<TraceLanguage>("python");
  const [code, setCode] = useState(LAB_SAMPLES[0].variants.optimal.python.code);
  const [fnName, setFnName] = useState(LAB_SAMPLES[0].variants.optimal.python.fn);
  const [running, setRunning] = useState(false);
  const [rows, setRows] = useState<BenchRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  function applyVariant(nextSample: LabSample, nextMode: LabMode, nextLang: TraceLanguage) {
    const variant = nextSample.variants[nextMode][nextLang];
    setCode(variant.code);
    setFnName(variant.fn);
    setRows(null);
    setError(null);
  }

  function chooseSample(s: LabSample) {
    setSample(s);
    applyVariant(s, mode, lang);
  }
  function chooseMode(m: LabMode) {
    setMode(m);
    applyVariant(sample, m, lang);
  }
  function chooseLang(l: TraceLanguage) {
    setLang(l);
    applyVariant(sample, mode, l);
  }

  async function handleRun() {
    if (running) return;
    setRunning(true);
    setError(null);
    setRows(null);
    try {
      const cases = sample.sizes.map((n) => sample.argsFor(n));
      const points: BenchPoint[] = await benchTrace(lang, code, fnName.trim(), cases);
      const theoryKey = sample.theory[mode];
      const baseIdx = points.findIndex((p) => p.steps > 0);
      const baseSteps = baseIdx >= 0 ? points[baseIdx].steps : 1;
      const baseTheory = THEORY_VALUE[theoryKey](sample.sizes[Math.max(0, baseIdx)]);
      const built: BenchRow[] = sample.sizes.map((n, i) => {
        const p = points[i] ?? { steps: 0, ms: 0 };
        const errText = p.error
          ? p.error.split("\n").map((l) => l.trim()).filter(Boolean).pop()
          : undefined;
        return {
          n,
          steps: p.steps,
          ms: p.ms,
          measured: baseSteps > 0 ? p.steps / baseSteps : 0,
          theory: baseTheory > 0 ? THEORY_VALUE[theoryKey](n) / baseTheory : 0,
          error: errText,
        };
      });
      setRows(built);
      const firstErr = built.find((r) => r.error);
      if (firstErr && built.every((r) => r.steps === 0)) {
        setError(`Bench failed at n=${firstErr.n}: ${firstErr.error}`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRunning(false);
    }
  }

  const theoryLabel = THEORY_LABEL[sample.theory[mode]];
  const toggleCls = (active: boolean) =>
    ({
      background: active ? "var(--acid)" : "transparent",
      borderColor: active ? "var(--acid)" : "var(--line)",
      color: active ? "var(--ink)" : "var(--dim)",
      fontWeight: active ? 700 : 400,
    }) as const;

  return (
    <div className="min-h-screen flex flex-col dot-grid grain" style={{ background: "var(--ink)" }}>
      <AppHeader streak={stats.streak} />
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-6 sm:py-10 gap-5">
        <div className="w-full max-w-4xl flex flex-col gap-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest mb-3 flex items-center gap-2" style={{ color: "var(--dim)" }}>
              <FlaskConical size={13} style={{ color: "var(--acid)" }} /> $ dsa-trace --lab
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold leading-[1.05] tracking-tight mb-2" style={{ color: "var(--fg)" }}>
              Measure it, don't guess it.
            </h1>
            <p className="text-sm leading-relaxed max-w-2xl" style={{ color: "var(--dim)" }}>
              Run the same algorithm in Python or Java at growing input sizes and watch the real
              growth curve (traced step executions) land on the theoretical one. Edit the code —
              the lab runs whatever is in the box.
            </p>
          </div>

          {/* Controls */}
          <div className="panel p-4 flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
              {LAB_SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => chooseSample(s)}
                  aria-pressed={sample.id === s.id}
                  className="font-mono text-xs px-3 py-1.5 border rounded-lg transition-colors"
                  style={toggleCls(sample.id === s.id)}
                >
                  {s.title}
                </button>
              ))}
            </div>
            <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>{sample.blurb}</p>

            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>approach</span>
              {(["brute", "optimal"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => chooseMode(m)}
                  aria-pressed={mode === m}
                  className="font-mono text-xs px-3 py-1.5 border rounded-lg transition-colors capitalize"
                  style={toggleCls(mode === m)}
                >
                  {m === "brute" ? "Brute force" : "Optimal"}
                </button>
              ))}
              <span className="font-mono text-[10px] uppercase tracking-widest ml-3" style={{ color: "var(--dim)" }}>language</span>
              {(["python", "java"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => chooseLang(l)}
                  aria-pressed={lang === l}
                  className="font-mono text-xs px-3 py-1.5 border rounded-lg transition-colors capitalize"
                  style={toggleCls(lang === l)}
                >
                  {l}
                </button>
              ))}
              <span className="font-mono text-[10px] uppercase tracking-widest ml-3" style={{ color: "var(--dim)" }}>entry</span>
              <input
                value={fnName}
                onChange={(e) => setFnName(e.target.value)}
                className="font-mono text-xs border px-2 py-1.5 rounded-lg outline-none w-32"
                style={{ borderColor: "var(--line)", background: "var(--ink)", color: "var(--fg)", caretColor: "var(--acid)" }}
                aria-label="Entry function name"
              />
              <button
                onClick={handleRun}
                disabled={running}
                className="ml-auto flex items-center gap-2 font-mono text-xs px-5 py-2.5 border rounded-lg font-bold transition-colors disabled:opacity-40"
                style={{
                  background: running ? "transparent" : "var(--acid)",
                  borderColor: running ? "var(--line)" : "var(--acid)",
                  color: running ? "var(--fg)" : "var(--ink)",
                }}
              >
                {running ? (
                  <><Loader2 size={12} className="animate-spin" /> RUNNING…</>
                ) : (
                  <><Play size={12} /> RUN BENCH</>
                )}
              </button>
            </div>

            <div className="border rounded-lg px-3 py-2" style={{ borderColor: "var(--line)", background: "var(--ink)" }}>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={12}
                spellCheck={false}
                className="w-full bg-transparent font-mono text-xs leading-relaxed outline-none resize-y placeholder:text-dim"
                style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
                aria-label={`${lang} code to benchmark`}
              />
            </div>
            <p className="font-mono text-[11px]" style={{ color: "var(--dim)" }}>
              sizes: {sample.sizes.join(", ")} · expected growth:{" "}
              <span style={{ color: "var(--fg)" }}>{theoryLabel}</span> · steps = traced line
              executions inside your code (deterministic); ms = wall time (noisy)
            </p>
            {error && (
              <p className="font-mono text-xs" style={{ color: "var(--bad)" }} role="alert">{error}</p>
            )}
          </div>

          {/* Results */}
          {rows && (
            <div className="panel p-4 flex flex-col gap-4">
              <div style={{ width: "100%", height: 280 }}>
                <ResponsiveContainer>
                  <LineChart data={rows} margin={{ top: 8, right: 12, bottom: 4, left: 0 }}>
                    <CartesianGrid stroke="var(--line)" strokeDasharray="3 3" />
                    <XAxis dataKey="n" tick={{ fill: "var(--dim)", fontSize: 11, fontFamily: "var(--app-font-mono)" }} stroke="var(--line-strong)" label={{ value: "n", position: "insideBottomRight", fill: "var(--dim)", fontSize: 11 }} />
                    <YAxis tick={{ fill: "var(--dim)", fontSize: 11, fontFamily: "var(--app-font-mono)" }} stroke="var(--line-strong)" />
                    <Tooltip content={<LabTooltip />} cursor={{ stroke: "var(--line-strong)" }} />
                    <Line type="monotone" dataKey="measured" name="measured" stroke="var(--acid)" strokeWidth={2} dot={{ r: 3 }} />
                    <Line type="monotone" dataKey="theory" name={`theory ${theoryLabel}`} stroke="var(--dim)" strokeWidth={1.5} strokeDasharray="5 4" dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full font-mono text-xs" style={{ color: "var(--fg)" }}>
                  <thead>
                    <tr style={{ color: "var(--dim)" }}>
                      <th className="text-left py-1 pr-4 font-normal">n</th>
                      <th className="text-left py-1 pr-4 font-normal">steps</th>
                      <th className="text-left py-1 pr-4 font-normal">time</th>
                      <th className="text-left py-1 font-normal">vs previous n</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={r.n} style={{ borderTop: "1px solid var(--line)" }}>
                        <td className="py-1.5 pr-4">{r.n}</td>
                        <td className="py-1.5 pr-4">{r.steps.toLocaleString()}</td>
                        <td className="py-1.5 pr-4">{r.ms.toFixed(1)} ms</td>
                        <td className="py-1.5">
                          {i === 0 || rows[i - 1].steps === 0
                            ? "—"
                            : `${(r.steps / rows[i - 1].steps).toFixed(2)}×`}
                          {r.error ? <span style={{ color: "var(--bad)" }}> · {r.error}</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
