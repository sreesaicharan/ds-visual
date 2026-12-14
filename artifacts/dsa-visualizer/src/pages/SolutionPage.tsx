import { useState } from "react";
import { Link, useLocation, useParams } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  ScanSearch,
} from "lucide-react";
import { AppHeader } from "../components/layout/AppHeader";
import { StriverStatusRadio } from "../components/StriverStatusRadio";
import { PlatformLinks } from "../components/PlatformLinks";
import { STRIVER_LINKS } from "../data/striverLinks";
import { downloadQuestionHtml } from "../lib/htmlVisual";
import { useHistory } from "../hooks/useHistory";
import { computeStats } from "../hooks/useStats";
import { useStriverProgress } from "../lib/striverProgress";
import {
  STRIVER_QUESTIONS,
  STRIVER_TOTAL,
  findStriverQuestion,
} from "../data/striverSheet";
import { STRIVER_JAVA_SOLUTIONS } from "../data/striverJavaSolutions";
import { STRIVER_CPP_SOLUTIONS } from "../data/striverCppSolutions";
import type { ExampleDef } from "./AnalyzePage";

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

  const id = params.id ?? "";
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
                  className="overflow-auto p-4 font-mono text-xs leading-relaxed"
                  style={{ color: "var(--fg)", background: "var(--ink)", maxHeight: 480 }}
                >
                  <code>{cppCode}</code>
                </pre>
              </div>
            </details>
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
