import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  Eye,
  FileCode2,
  Lightbulb,
  Loader2,
  ScanSearch,
} from "lucide-react";
import { AppHeader } from "../components/layout/AppHeader";
import { StriverStatusRadio } from "../components/StriverStatusRadio";
import { PlatformLinks } from "../components/PlatformLinks";
import { STRIVER_LINKS } from "../data/striverLinks";
import { downloadQuestionHtml } from "../lib/htmlVisual";
import { API_BASE_URL } from "../lib/ai/client";
import { useHistory } from "../hooks/useHistory";
import { computeStats } from "../hooks/useStats";
import { useStriverProgress } from "../lib/striverProgress";
import {
  STRIVER_QUESTIONS,
  STRIVER_TOTAL,
  findStriverQuestion,
} from "../data/striverSheet";
import { STRIVER_JAVA_SOLUTIONS } from "../data/striverJavaSolutions";
import { buildSheetProblemText } from "@/lib/sheetExamples";
import { STRIVER_CPP_SOLUTIONS } from "../data/striverCppSolutions";
import { EXAMPLES, type ExampleDef } from "./AnalyzePage";

const REPO_BASE = "https://github.com/IbrahimBagwan1/Strivers-A2Z-DSA-Sheet";
const TUF_URL =
  "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2";

const DIFF_COLOR: Record<string, string> = {
  Easy: "var(--ok)",
  Medium: "var(--signal)",
  Hard: "var(--bad)",
};

function CodeBlock({ title, code, badge }: { title: string; code: string; badge?: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable (permissions) — ignore.
    }
  }
  return (
    <section className="panel overflow-hidden" aria-label={title}>
      <div
        className="flex items-center gap-2 px-4 py-2.5 border-b"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
      >
        <FileCode2 size={13} style={{ color: "var(--acid)" }} />
        <span className="font-mono text-xs font-bold uppercase tracking-widest" style={{ color: "var(--fg)" }}>
          {title}
        </span>
        {badge && (
          <span className="font-mono text-[10px] border px-1.5 py-px rounded" style={{ borderColor: "var(--line-strong)", color: "var(--dim)" }}>
            {badge}
          </span>
        )}
        <button
          type="button"
          onClick={copy}
          className="ml-auto flex items-center gap-1.5 font-mono text-[11px] px-2.5 py-1 border rounded-lg transition-colors hover:border-line-strong"
          style={{ borderColor: "var(--line)", color: copied ? "var(--ok)" : "var(--dim)" }}
          aria-label={`Copy ${title} code`}
        >
          {copied ? <Check size={12} /> : <Copy size={12} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre
        className="overflow-auto p-4 font-mono text-[13px] leading-relaxed"
        style={{ color: "var(--fg)", background: "var(--ink)", maxHeight: 560 }}
      >
        <code>{code}</code>
      </pre>
    </section>
  );
}

interface Props {
  onLoadExample: (example: ExampleDef) => void;
}

export function SolutionPage({ onLoadExample }: Props) {
  const params = useParams();
  const [, navigate] = useLocation();
  const { history } = useHistory();
  const stats = computeStats(history);
  const { setStatus, statusOf } = useStriverProgress();
  const [hints, setHints] = useState<string[]>([]);
  const [hintBusy, setHintBusy] = useState(false);
  const [hintError, setHintError] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);

  const id = params.id ?? "";

  // Flashcard + hints reset per question.
  useEffect(() => {
    setHints([]);
    setHintError(null);
    setRevealed(false);
  }, [id]);
  const question = findStriverQuestion(id);

  if (!question) {
    return (
      <div className="min-h-screen flex flex-col dot-grid grain" style={{ background: "var(--ink)" }}>
        <AppHeader streak={stats.streak} />
        <main className="flex-1 flex flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.3em]" style={{ color: "var(--bad)" }}>
            Problem not found
          </p>
          <p className="text-sm max-w-md" style={{ color: "var(--dim)" }}>
            That sheet question doesn't exist (it may have been renamed). Head back to the sheet and pick from there.
          </p>
          <Link
            href="/learn"
            className="font-mono text-xs font-bold px-4 py-2 transition-all hover:brightness-110"
            style={{ background: "var(--acid)", color: "var(--ink)", borderRadius: 10 }}
          >
            ← back to the sheet
          </Link>
        </main>
      </div>
    );
  }

  const javaCode = STRIVER_JAVA_SOLUTIONS[question.id];
  const cppCode = STRIVER_CPP_SOLUTIONS[question.id];
  const githubUrl = `${REPO_BASE}/blob/main/${question.repoPath
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  const prev = question.index > 0 ? STRIVER_QUESTIONS[question.index - 1] : undefined;
  const next =
    question.index < STRIVER_TOTAL - 1 ? STRIVER_QUESTIONS[question.index + 1] : undefined;
  const status = statusOf(question.id);

  const q = question;

  const exampleMatch = EXAMPLES.find(
    (e) => e.name === q.title || e.text.split("\n")[0].trim() === q.title,
  );
  const statementText = exampleMatch
    ? exampleMatch.text
    : `${buildSheetProblemText(q, javaCode)}\n\nOpen the LeetCode/GFG links below for constraints and examples, then implement it in Java.`;

  async function getHint() {
    if (hintBusy || hints.length >= 3) return;
    setHintBusy(true);
    setHintError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/hint`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: q.title,
          stepTitle: q.stepTitle,
          topicTitle: q.topicTitle,
          level: hints.length + 1,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { hint?: string; error?: string };
      if (!res.ok || !body.hint) {
        throw new Error(body.error ?? `Hint request failed (${res.status})`);
      }
      setHints((h) => [...h, body.hint as string]);
    } catch (err) {
      setHintError(err instanceof Error ? err.message : "Hint request failed. Try again.");
    } finally {
      setHintBusy(false);
    }
  }

  function analyzeWithAi() {
    onLoadExample({
      name: q.title,
      tag: q.stepTitle,
      difficulty: q.difficulty ?? "Medium",
      text: `${q.title}\n\nSolve this Striver A2Z DSA sheet problem (${q.stepTitle} — ${q.topicTitle}).\n\nReference solution (C++): ${githubUrl}`,
    });
  }

  return (
    <div className="min-h-screen flex flex-col dot-grid grain" style={{ background: "var(--ink)" }}>
      <AppHeader streak={stats.streak} title={question.title} />
      <main className="flex-1 flex flex-col items-center px-4 sm:px-6 py-6 sm:py-8 gap-5">
        <div className="w-full max-w-4xl flex flex-col gap-4">
          <Link
            href="/learn"
            className="inline-flex items-center gap-1.5 font-mono text-xs w-fit transition-colors hover:text-acid"
            style={{ color: "var(--dim)" }}
          >
            <ArrowLeft size={13} /> A2Z Sheet
          </Link>

          <div>
            <p className="font-mono text-[11px] mb-2" style={{ color: "var(--dim)" }}>
              {question.stepTitle} <span className="mx-1">›</span> {question.topicTitle}
              <span className="mx-1">›</span> #{question.index + 1} of {STRIVER_TOTAL}
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold leading-tight tracking-tight" style={{ color: "var(--fg)" }}>
              {question.title}
            </h1>
            <div className="flex flex-wrap items-center gap-3 mt-3">
              {question.difficulty && (
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px]" style={{ color: "var(--dim)" }}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: DIFF_COLOR[question.difficulty] }} />
                  {question.difficulty}
                </span>
              )}
              <StriverStatusRadio
                questionId={question.id}
                value={status}
                onChange={(s) => setStatus(question.id, s)}
              />
            </div>
          </div>

          <section className="panel p-4" aria-label="Problem statement">
            <p className="font-mono text-[10px] uppercase tracking-[0.25em] mb-2" style={{ color: "var(--acid)" }}>
              Problem
            </p>
            <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: "var(--fg)" }}>
              {statementText}
            </p>
          </section>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={analyzeWithAi}
              className="flex items-center gap-2 font-mono text-xs px-4 py-2 border rounded-lg font-bold transition-all hover:brightness-110"
              style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
            >
              <ScanSearch size={13} /> ANALYZE WITH AI →
            </button>
            <a
              href={githubUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 font-mono text-xs px-4 py-2 border rounded-lg transition-colors"
              style={{ borderColor: "var(--line)", color: "var(--fg)", background: "var(--surface)" }}
            >
              <ExternalLink size={12} /> Reference C++ on GitHub
            </a>
            <a
              href={TUF_URL}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 font-mono text-xs px-4 py-2 border rounded-lg transition-colors"
              style={{ borderColor: "var(--line)", color: "var(--fg)", background: "var(--surface)" }}
            >
              <ExternalLink size={12} /> Official sheet (TUF)
            </a>
            <PlatformLinks links={STRIVER_LINKS[question.id]} variant="full" />
            <button
              type="button"
              onClick={() => downloadQuestionHtml(question)}
              className="flex items-center gap-2 font-mono text-xs px-4 py-2 border rounded-lg font-bold transition-all hover:brightness-110"
              style={{ borderColor: "var(--acid)", color: "var(--acid)", background: "color-mix(in srgb, var(--acid) 10%, transparent)" }}
              aria-label="Download standalone HTML visualization for this problem"
              title="Downloads a self-contained HTML file visualizing this problem's data structure"
            >
              <Download size={13} /> HTML VISUAL ↓
            </button>
          </div>

          {/* Progressive hints — struggle first, peek gradually */}
          <section className="panel p-4" aria-label="Hints">
            <div className="flex flex-wrap items-center gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.2em] flex items-center gap-2" style={{ color: "var(--signal)" }}>
                <Lightbulb size={14} /> Stuck? Take a hint
              </p>
              <button
                type="button"
                onClick={() => void getHint()}
                disabled={hintBusy || hints.length >= 3}
                className="ml-auto flex items-center gap-2 font-mono text-[11px] font-bold border rounded-lg px-3 py-1.5 transition-all hover:brightness-125 disabled:opacity-40"
                style={{ borderColor: "var(--signal)", color: "var(--signal)", background: "color-mix(in srgb, var(--signal) 10%, transparent)" }}
              >
                {hintBusy ? <Loader2 size={12} className="animate-spin" /> : <Lightbulb size={12} />}
                {hints.length >= 3 ? "ALL HINTS USED" : `HINT ${hints.length + 1} OF 3`}
              </button>
            </div>
            {hints.length === 0 && !hintError && (
              <p className="font-mono text-[11px] mt-2" style={{ color: "var(--dim)" }}>
                Hints escalate: pattern name → approach outline → pseudocode-level detail. No code, ever.
              </p>
            )}
            {hintError && (
              <p className="font-mono text-xs mt-2" style={{ color: "var(--bad)" }} role="alert">{hintError}</p>
            )}
            <div className="flex flex-col gap-2 mt-3">
              {hints.map((hint, i) => (
                <p key={i} className="font-mono text-[13px] leading-relaxed flex gap-2.5" style={{ color: "var(--fg)" }}>
                  <span className="font-bold flex-shrink-0" style={{ color: "var(--signal)" }}>L{i + 1}</span>
                  <span>{hint}</span>
                </p>
              ))}
            </div>
          </section>

          {/* Flashcard cover: solutions stay hidden until revealed */}
          <div className="relative flex flex-col gap-4">
            <div className={!revealed ? "blur-sm select-none pointer-events-none" : undefined} aria-hidden={!revealed || undefined}>
              {javaCode ? (
                <CodeBlock title="Java solution" code={javaCode} badge="curated" />
              ) : (
                <section className="panel p-4" aria-label="Java solution status">
                  <p className="font-mono text-xs leading-relaxed" style={{ color: "var(--dim)" }}>
                    <span style={{ color: "var(--fg)" }}>Java solution not added yet for this problem.</span>{" "}
                    The reference C++ solution from the sheet repo is below — it uses the same algorithm,
                    and the official sheet linked above walks through the approach.
                  </p>
                </section>
              )}

              {cppCode && (
                <div className="mt-4">
                  <details className="panel overflow-hidden group">
                    <summary
                      className="flex items-center gap-2 px-4 py-3 cursor-pointer font-mono text-xs uppercase tracking-widest list-none"
                      style={{ color: "var(--dim)", background: "var(--surface)" }}
                    >
                      <FileCode2 size={13} style={{ color: "var(--dim)" }} />
                      Reference C++ solution (sheet repo)
                      <span className="ml-auto text-[10px] normal-case tracking-normal group-open:hidden">show</span>
                    </summary>
                    <div className="border-t" style={{ borderColor: "var(--line)" }}>
                      <pre
                        className="overflow-auto p-4 font-mono text-[13px] leading-relaxed"
                        style={{ color: "var(--fg)", background: "var(--ink)", maxHeight: 480 }}
                      >
                        <code>{cppCode}</code>
                      </pre>
                    </div>
                  </details>
                </div>
              )}
            </div>

            {!revealed && (
              <div
                className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-xl text-center px-6"
                style={{ background: "color-mix(in srgb, var(--surface) 72%, transparent)" }}
              >
                <Eye size={22} style={{ color: "var(--acid)" }} aria-hidden="true" />
                <p className="text-sm font-bold" style={{ color: "var(--fg)" }}>
                  Solution hidden — recall the approach first
                </p>
                <p className="font-mono text-[11px] max-w-sm" style={{ color: "var(--dim)" }}>
                  Say the pattern and sketch the algorithm in your head (or grab a hint above), then reveal.
                </p>
                <button
                  type="button"
                  onClick={() => setRevealed(true)}
                  className="flex items-center gap-2 font-mono text-xs px-4 py-2 border rounded-lg font-bold transition-all hover:brightness-110"
                  style={{ background: "var(--acid)", borderColor: "var(--acid)", color: "var(--ink)" }}
                >
                  <Eye size={13} /> REVEAL SOLUTION
                </button>
              </div>
            )}
          </div>

          {revealed && (
            <div className="panel p-4 flex flex-wrap items-center gap-3" aria-label="Self grade">
              <span className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                Did you get it?
              </span>
              <button
                type="button"
                onClick={() => setStatus(question.id, "done")}
                aria-pressed={status === "done"}
                className="flex items-center gap-1.5 font-mono text-[11px] font-bold border rounded-lg px-3 py-1.5 transition-all hover:brightness-110"
                style={{
                  borderColor: "var(--ok)",
                  color: status === "done" ? "var(--ink)" : "var(--ok)",
                  background: status === "done" ? "var(--ok)" : "color-mix(in srgb, var(--ok) 12%, transparent)",
                }}
              >
                <Check size={12} /> I KNEW THIS
              </button>
              <button
                type="button"
                onClick={() => setStatus(question.id, "attempted")}
                aria-pressed={status === "attempted"}
                className="flex items-center gap-1.5 font-mono text-[11px] font-bold border rounded-lg px-3 py-1.5 transition-all hover:brightness-110"
                style={{
                  borderColor: "var(--signal)",
                  color: status === "attempted" ? "var(--ink)" : "var(--signal)",
                  background: status === "attempted" ? "var(--signal)" : "color-mix(in srgb, var(--signal) 12%, transparent)",
                }}
              >
                STILL LEARNING
              </button>
            </div>
          )}

          <nav className="flex flex-col sm:flex-row gap-3 mt-2" aria-label="Adjacent problems">
            {prev ? (
              <button
                type="button"
                onClick={() => navigate(`/learn/${prev.id}`)}
                className="flex-1 panel p-3 text-left transition-colors hover:border-line-strong min-w-0"
              >
                <span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                  <ArrowLeft size={11} /> Previous
                </span>
                <span className="block text-sm font-bold truncate mt-1" style={{ color: "var(--fg)" }}>{prev.title}</span>
              </button>
            ) : (
              <span className="flex-1" />
            )}
            {next && (
              <button
                type="button"
                onClick={() => navigate(`/learn/${next.id}`)}
                className="flex-1 panel p-3 text-right transition-colors hover:border-line-strong min-w-0"
              >
                <span className="flex items-center justify-end gap-1.5 font-mono text-[10px] uppercase tracking-widest" style={{ color: "var(--dim)" }}>
                  Next <ArrowRight size={11} />
                </span>
                <span className="block text-sm font-bold truncate mt-1" style={{ color: "var(--fg)" }}>{next.title}</span>
              </button>
            )}
          </nav>
        </div>
      </main>
    </div>
  );
}
