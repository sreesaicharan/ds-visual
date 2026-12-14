import { useMemo, useState } from "react";
import { Link } from "wouter";
import { ChevronDown, ChevronRight, Download, GraduationCap, RefreshCw, Search, Upload } from "lucide-react";
import { AppHeader } from "../components/layout/AppHeader";
import { StriverStatusRadio, type StatusChoice } from "../components/StriverStatusRadio";
import { PlatformLinks } from "../components/PlatformLinks";
import { STRIVER_LINKS } from "../data/striverLinks";
import { downloadQuestionHtml } from "../lib/htmlVisual";
import { useHistory } from "../hooks/useHistory";
import { computeStats } from "../hooks/useStats";
import { countProgress, revisionDueIds, useStriverProgress } from "../lib/striverProgress";
import {
  STRIVER_QUESTIONS,
  STRIVER_STEPS,
  type StriverQuestionRef,
} from "../data/striverSheet";

const DIFF_COLOR: Record<string, string> = {
  Easy: "var(--ok)",
  Medium: "var(--signal)",
  Hard: "var(--bad)",
};

const BY_ID = new Map(STRIVER_QUESTIONS.map((q) => [q.id, q]));

export function LearnPage() {
  const { history } = useHistory();
  const stats = computeStats(history);
  const { progress, setStatus, statusOf } = useStriverProgress();
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | StatusChoice>("all");
  const [openSteps, setOpenSteps] = useState<Set<number>>(() => new Set([1]));

  const overall = useMemo(
    () => countProgress(progress, STRIVER_QUESTIONS.map((q) => q.id)),
    [progress],
  );

  const dueQuestions = useMemo(
    () =>
      revisionDueIds(progress, STRIVER_QUESTIONS.map((q) => q.id))
        .map((id) => BY_ID.get(id))
        .filter((q): q is NonNullable<typeof q> => !!q),
    [progress],
  );

  // Activity heatmap: last 119 days of analyzes (history) + progress touches.
  const heatWeeks = useMemo(() => {
    const counts = new Map<string, number>();
    const bump = (ts: number) => {
      if (!ts) return;
      const d = new Date(ts);
      const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      counts.set(k, (counts.get(k) ?? 0) + 1);
    };
    for (const e of history) bump(e.timestamp);
    for (const entry of Object.values(progress)) bump(entry.t);
    const days: Array<{ key: string; label: string; count: number }> = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    for (let i = 118; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86_400_000);
      const k = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      days.push({
        key: k,
        label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }),
        count: counts.get(k) ?? 0,
      });
    }
    const weeks: Array<typeof days> = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
    return weeks;
  }, [history, progress]);

  function exportProgress() {
    const raw = localStorage.getItem("dsa-trace:striver-progress:v1") ?? "{}";
    const blob = new Blob(
      [JSON.stringify({ app: "dsa-trace", exportedAt: new Date().toISOString(), progress: JSON.parse(raw) }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dsa-trace-progress.json";
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function importProgress(file: File) {
    try {
      const parsed = JSON.parse(await file.text()) as { progress?: unknown };
      const candidate = parsed && typeof parsed === "object" && "progress" in parsed ? parsed.progress : parsed;
      if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
        throw new Error("bad file");
      }
      localStorage.setItem("dsa-trace:striver-progress:v1", JSON.stringify(candidate));
      window.location.reload();
    } catch {
      window.alert("That file is not a valid dsa-trace progress backup.");
    }
  }
  const donePct = overall.total ? (overall.done / overall.total) * 100 : 0;
  const attemptedPct = overall.total ? (overall.attempted / overall.total) * 100 : 0;

  const filtering = query.trim() !== "" || statusFilter !== "all";
  const q = query.trim().toLowerCase();

  function matches(question: StriverQuestionRef, topicTitle: string, stepTitle: string): boolean {
    if (statusFilter !== "all" && statusOf(question.id) !== statusFilter) return false;
    if (!q) return true;
    return (
      question.title.toLowerCase().includes(q) ||
      topicTitle.toLowerCase().includes(q) ||
      stepTitle.toLowerCase().includes(q)
    );
  }

  function toggleStep(no: number) {
    setOpenSteps((prev) => {
      const next = new Set(prev);
      if (next.has(no)) next.delete(no);
      else next.add(no);
      return next;
    });
  }

  const filterBtn = (active: boolean) =>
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
              <GraduationCap size={14} style={{ color: "var(--acid)" }} /> $ dsa-trace --learn
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold leading-[1.05] tracking-tight mb-2" style={{ color: "var(--fg)" }}>
              Striver's A2Z DSA Sheet
            </h1>
            <p className="text-sm leading-relaxed max-w-2xl" style={{ color: "var(--dim)" }}>
              {overall.total} problems across {STRIVER_STEPS.length} steps — the classic interview-prep
              roadmap. Mark each problem <span style={{ color: "var(--fg)" }}>To do / Attempted / Done</span>,
              open its solution page for Java code, and track your progress step by step.
            </p>
          </div>

          {/* Overall progress */}
          <section className="panel p-4 flex flex-col gap-3" aria-label="Overall progress">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="font-mono text-2xl font-bold" style={{ color: "var(--acid)" }}>
                {overall.total ? Math.round(((overall.done + overall.attempted) / overall.total) * 100) : 0}%
              </span>
              <span className="font-mono text-xs" style={{ color: "var(--ok)" }}>● {overall.done} done</span>
              <span className="font-mono text-xs" style={{ color: "var(--signal)" }}>● {overall.attempted} attempted</span>
              <span className="font-mono text-xs" style={{ color: "var(--dim)" }}>● {overall.todo} to do</span>
              <span className="font-mono text-xs ml-auto" style={{ color: "var(--dim)" }}>
                {overall.done + overall.attempted}/{overall.total}
              </span>
            </div>
            <div
              className="flex h-2.5 rounded-full overflow-hidden"
              style={{ background: "var(--elevated)" }}
              role="progressbar"
              aria-valuenow={Math.round(donePct + attemptedPct)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Sheet progress"
            >
              <div style={{ width: `${donePct}%`, background: "var(--ok)" }} />
              <div style={{ width: `${attemptedPct}%`, background: "var(--signal)" }} />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={exportProgress}
                className="flex items-center gap-1.5 font-mono text-[11px] border border-line rounded-lg px-2.5 py-1.5 transition-colors hover:border-line-strong"
                style={{ color: "var(--dim)", background: "var(--surface)" }}
              >
                <Download size={12} /> Export progress
              </button>
              <label
                className="flex items-center gap-1.5 font-mono text-[11px] border border-line rounded-lg px-2.5 py-1.5 transition-colors hover:border-line-strong cursor-pointer"
                style={{ color: "var(--dim)", background: "var(--surface)" }}
              >
                <Upload size={12} /> Import
                <input
                  type="file"
                  accept="application/json,.json"
                  className="sr-only"
                  aria-label="Import progress backup JSON"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void importProgress(f);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
          </section>

          {/* Revision due (spaced repetition) */}
          {dueQuestions.length > 0 && (
            <section className="panel p-4" style={{ borderColor: "var(--signal)" }} aria-label="Due for revision">
              <p className="font-mono text-xs uppercase tracking-[0.2em] flex items-center gap-2 mb-1" style={{ color: "var(--signal)" }}>
                <RefreshCw size={13} /> Due for revision ({dueQuestions.length})
              </p>
              <p className="font-mono text-[11px] mb-3" style={{ color: "var(--dim)" }}>
                Attempted 7+ days ago or Done 30+ days ago — quick refresh keeps them solid.
              </p>
              <div className="flex flex-wrap gap-2">
                {dueQuestions.slice(0, 14).map((q) => (
                  <Link
                    key={q.id}
                    href={`/learn/${q.id}`}
                    className="font-mono text-xs border rounded-lg px-2.5 py-1.5 transition-colors hover:border-line-strong"
                    style={{ borderColor: "var(--line)", color: "var(--fg)", background: "var(--surface)" }}
                  >
                    {q.title}
                  </Link>
                ))}
                {dueQuestions.length > 14 && (
                  <span className="font-mono text-[11px] self-center" style={{ color: "var(--dim)" }}>
                    +{dueQuestions.length - 14} more below
                  </span>
                )}
              </div>
            </section>
          )}

          {/* Activity heatmap */}
          <section className="panel p-4" aria-label="Activity last 119 days">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] mb-3" style={{ color: "var(--dim)" }}>
              activity · last 119 days
            </p>
            <div className="flex gap-[3px] overflow-x-auto pb-1" role="img" aria-label="Activity heatmap of analyzes and sheet updates">
              {heatWeeks.map((week, wi) => (
                <div key={wi} className="flex flex-col gap-[3px] flex-shrink-0">
                  {week.map((day) => (
                    <div
                      key={day.key}
                      title={`${day.label}: ${day.count} activit${day.count === 1 ? "y" : "ies"}`}
                      className="w-3 h-3 rounded-[3px]"
                      style={{
                        background:
                          day.count === 0
                            ? "var(--elevated)"
                            : `color-mix(in srgb, var(--acid) ${Math.min(100, 25 + day.count * 25)}%, var(--elevated))`,
                      }}
                    />
                  ))}
                </div>
              ))}
            </div>
            <p className="font-mono text-[10px] mt-2 flex items-center gap-1.5" style={{ color: "var(--dim)" }}>
              less
              {[0, 1, 2, 3].map((lvl) => (
                <span
                  key={lvl}
                  className="inline-block w-3 h-3 rounded-[3px]"
                  style={{
                    background:
                      lvl === 0
                        ? "var(--elevated)"
                        : `color-mix(in srgb, var(--acid) ${25 + lvl * 25}%, var(--elevated))`,
                  }}
                />
              ))}
              more
            </p>
          </section>

          {/* Search + filters */}
          <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
            <div
              className="flex-1 flex items-center gap-2 border px-3 py-2 rounded-lg"
              style={{ borderColor: "var(--line)", background: "var(--surface)" }}
            >
              <Search size={13} style={{ color: "var(--dim)" }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search problems, topics, steps…"
                className="flex-1 bg-transparent font-mono text-xs outline-none placeholder:text-dim"
                style={{ color: "var(--fg)", caretColor: "var(--acid)" }}
                aria-label="Search sheet problems"
              />
            </div>
            <div className="flex items-center gap-2 flex-shrink-0" role="group" aria-label="Filter by status">
              {(["all", "todo", "attempted", "done"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setStatusFilter(f)}
                  aria-pressed={statusFilter === f}
                  className="font-mono text-[11px] px-3 py-2 border rounded-lg transition-colors capitalize"
                  style={filterBtn(statusFilter === f)}
                >
                  {f === "all" ? "All" : f === "todo" ? "To do" : f}
                </button>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div className="flex flex-col gap-3">
            {STRIVER_STEPS.map((step) => {
              const stepCounts = countProgress(
                progress,
                step.topics.flatMap((t) => t.questions.map((x) => x.id)),
              );
              const visibleTopics = step.topics
                .map((topic) => ({
                  topic,
                  questions: topic.questions.filter((x) => {
                    const ref = BY_ID.get(x.id);
                    return ref ? matches(ref, topic.title, step.title) : false;
                  }),
                }))
                .filter((g) => g.questions.length > 0);
              if (filtering && visibleTopics.length === 0) return null;
              const open = filtering || openSteps.has(step.no);
              const stepPct = stepCounts.total
                ? ((stepCounts.done + stepCounts.attempted) / stepCounts.total) * 100
                : 0;
              return (
                <section key={step.id} className="panel overflow-hidden" aria-label={`Step ${step.no}: ${step.title}`}>
                  <button
                    type="button"
                    onClick={() => toggleStep(step.no)}
                    aria-expanded={open}
                    className="w-full flex items-center gap-3 px-4 py-3 text-left"
                  >
                    <span className="font-mono text-[10px] uppercase tracking-[0.25em] flex-shrink-0" style={{ color: "var(--acid)" }}>
                      Step {step.no}
                    </span>
                    <span className="font-bold text-sm flex-1 min-w-0 truncate" style={{ color: "var(--fg)" }}>
                      {step.title}
                    </span>
                    <span className="hidden md:block w-28 h-1.5 rounded-full overflow-hidden flex-shrink-0" style={{ background: "var(--elevated)" }}>
                      <span className="block h-full" style={{ width: `${stepPct}%`, background: "var(--acid)" }} />
                    </span>
                    <span className="font-mono text-[11px] flex-shrink-0" style={{ color: "var(--dim)" }}>
                      {stepCounts.done + stepCounts.attempted}/{stepCounts.total}
                    </span>
                    <ChevronDown
                      size={15}
                      className="flex-shrink-0 transition-transform"
                      style={{ color: "var(--dim)", transform: open ? "rotate(180deg)" : undefined }}
                    />
                  </button>

                  {open && (
                    <div className="border-t" style={{ borderColor: "var(--line)" }}>
                      {visibleTopics.map(({ topic, questions }) => (
                        <div key={topic.id}>
                          <p className="px-4 pt-3 pb-1 font-mono text-[10px] uppercase tracking-[0.25em]" style={{ color: "var(--dim)" }}>
                            {topic.title}
                            <span className="ml-2 normal-case tracking-normal">{questions.length}</span>
                          </p>
                          <div>
                            {questions.map((question) => {
                              const ref = BY_ID.get(question.id);
                              const status = statusOf(question.id);
                              return (
                                <div
                                  key={question.id}
                                  className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 py-2 border-t first:border-t-0"
                                  style={{ borderColor: "color-mix(in srgb, var(--line) 55%, transparent)" }}
                                >
                                  <span className="font-mono text-[11px] w-7 flex-shrink-0 text-right" style={{ color: "var(--dim)" }}>
                                    {ref ? ref.index + 1 : ""}
                                  </span>
                                  <StriverStatusRadio
                                    questionId={question.id}
                                    value={status}
                                    onChange={(s) => setStatus(question.id, s)}
                                    size="sm"
                                  />
                                  <Link
                                    href={`/learn/${question.id}`}
                                    className="flex-1 min-w-0 group flex items-center gap-1.5"
                                    aria-label={`Open solution: ${question.title}`}
                                  >
                                    <span
                                      className="text-sm truncate group-hover:underline"
                                      style={{
                                        color: status === "done" ? "var(--dim)" : "var(--fg)",
                                        textDecoration: status === "done" ? "line-through" : undefined,
                                      }}
                                    >
                                      {question.title}
                                    </span>
                                    <ChevronRight size={13} className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: "var(--dim)" }} />
                                  </Link>
                                  <span className="hidden sm:inline-flex flex-shrink-0">
                                    <PlatformLinks links={STRIVER_LINKS[question.id]} />
                                  </span>
                                  {ref && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        downloadQuestionHtml(ref);
                                      }}
                                      title="Download standalone HTML visualization"
                                      aria-label={`Download HTML visualization for ${question.title}`}
                                      className="flex-shrink-0 p-1.5 border rounded-lg transition-colors hover:border-line-strong"
                                      style={{ borderColor: "var(--line)", color: "var(--dim)", background: "var(--surface)" }}
                                    >
                                      <Download size={12} />
                                    </button>
                                  )}
                                  {question.difficulty && (
                                    <span className="hidden sm:inline-flex items-center gap-1.5 font-mono text-[10px] flex-shrink-0" style={{ color: "var(--dim)" }}>
                                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: DIFF_COLOR[question.difficulty] }} />
                                      {question.difficulty}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              );
            })}
            {filtering && (
              <p className="font-mono text-xs text-center py-4" style={{ color: "var(--dim)" }}>
                No questions match this filter.
              </p>
            )}
          </div>

          <p className="font-mono text-[11px] leading-relaxed" style={{ color: "var(--dim)" }}>
            Sheet structure and reference C++ solutions via the{" "}
            <a
              href="https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet"
              target="_blank"
              rel="noreferrer"
              className="underline"
              style={{ color: "var(--acid)" }}
            >
              Strivers-A2Z-DSA-Sheet repository
            </a>{" "}
            · Official sheet:{" "}
            <a
              href="https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2"
              target="_blank"
              rel="noreferrer"
              className="underline"
              style={{ color: "var(--acid)" }}
            >
              takeUforward
            </a>
            . Progress is saved in your browser.
          </p>
        </div>
      </main>
    </div>
  );
}
