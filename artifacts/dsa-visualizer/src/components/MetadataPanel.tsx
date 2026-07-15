import type { AnalysisResult, SimilarProblem } from "@/lib/ai/types";
import { Brain, Clock, Lightbulb, AlertTriangle, Shield, Bookmark, Layers } from "lucide-react";

interface Props {
  result: AnalysisResult;
}

function Section({
  icon,
  title,
  accent,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  accent?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className="rounded-xl p-4"
      style={{
        background: "rgba(255,255,255,0.025)",
        border: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div className="flex items-center gap-2 mb-3">
        <span style={{ color: accent ?? "#f472b6" }}>{icon}</span>
        <span
          className="text-xs font-semibold uppercase tracking-wider"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

function BulletList({ items, accent }: { items: string[]; accent?: string }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm" style={{ color: "rgba(255,255,255,0.6)" }}>
          <span className="mt-0.5 flex-shrink-0" style={{ color: accent ?? "#f472b6" }}>
            ›
          </span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const DIFFICULTY_STYLE: Record<string, { bg: string; color: string }> = {
  Easy: { bg: "rgba(16,185,129,0.12)", color: "#34d399" },
  Medium: { bg: "rgba(245,158,11,0.12)", color: "#fbbf24" },
  Hard: { bg: "rgba(239,68,68,0.12)", color: "#f87171" },
};

function SimilarCard({ problem }: { problem: SimilarProblem }) {
  const style = DIFFICULTY_STYLE[problem.difficulty] ?? DIFFICULTY_STYLE["Medium"];
  return (
    <div
      className="rounded-lg p-3"
      style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="text-sm font-medium" style={{ color: "rgba(255,255,255,0.85)" }}>
          {problem.title}
        </span>
        <span
          className="text-xs px-1.5 py-0.5 rounded flex-shrink-0 font-medium"
          style={{ background: style.bg, color: style.color }}
        >
          {problem.difficulty}
        </span>
      </div>
      <span
        className="text-xs px-1.5 py-0.5 rounded font-mono"
        style={{ background: "rgba(244,114,182,0.1)", color: "#f472b6" }}
      >
        {problem.pattern}
      </span>
      <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.35)" }}>
        {problem.why}
      </p>
    </div>
  );
}

export function MetadataPanel({ result }: Props) {
  return (
    <div className="space-y-3">
      {/* Pattern header */}
      <div
        className="rounded-xl p-4"
        style={{
          background:
            "linear-gradient(135deg, rgba(249,115,22,0.1), rgba(168,85,247,0.1))",
          border: "1px solid rgba(249,115,22,0.2)",
        }}
      >
        <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
          <span className="text-base font-bold" style={{ color: "#fff" }}>
            {result.pattern}
          </span>
          <div className="flex gap-1.5 flex-wrap">
            {/* Explicitly labeled Time complexity */}
            <span
              className="text-xs rounded px-2 py-0.5 font-mono flex items-center gap-1"
              style={{
                background: "rgba(16,185,129,0.12)",
                color: "#34d399",
                border: "1px solid rgba(16,185,129,0.2)",
              }}
            >
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 10 }}>Time</span>
              {result.complexity.time}
            </span>
            {/* Explicitly labeled Space complexity */}
            <span
              className="text-xs rounded px-2 py-0.5 font-mono flex items-center gap-1"
              style={{
                background: "rgba(56,189,248,0.12)",
                color: "#38bdf8",
                border: "1px solid rgba(56,189,248,0.2)",
              }}
            >
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 10 }}>Space</span>
              {result.complexity.space}
            </span>
          </div>
        </div>
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.5)" }}>
          {result.patternExplanation}
        </p>
      </div>

      <Section icon={<Brain size={14} />} title="Intuition" accent="#f97316">
        <p className="text-sm" style={{ color: "rgba(255,255,255,0.65)" }}>
          {result.intuition}
        </p>
      </Section>

      <Section icon={<Clock size={14} />} title="Complexity" accent="#38bdf8">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span
              className="w-14 text-xs font-semibold uppercase tracking-wider"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              Time
            </span>
            <code className="text-sm font-mono font-bold" style={{ color: "#34d399" }}>
              {result.complexity.time}
            </code>
          </div>
          <div className="flex items-center gap-3">
            <span
              className="w-14 text-xs font-semibold uppercase tracking-wider"
              style={{ color: "rgba(255,255,255,0.3)" }}
            >
              Space
            </span>
            <code className="text-sm font-mono font-bold" style={{ color: "#38bdf8" }}>
              {result.complexity.space}
            </code>
          </div>
          <p className="text-xs mt-1" style={{ color: "rgba(255,255,255,0.3)" }}>
            {result.complexity.explanation}
          </p>
        </div>
      </Section>

      <Section icon={<Lightbulb size={14} />} title="Key Insights" accent="#f59e0b">
        <BulletList items={result.keyInsights} accent="#f59e0b" />
      </Section>

      <Section icon={<AlertTriangle size={14} />} title="Common Mistakes" accent="#ef4444">
        <BulletList items={result.commonMistakes} accent="#ef4444" />
      </Section>

      <Section icon={<Shield size={14} />} title="Edge Cases" accent="#f472b6">
        <BulletList items={result.edgeCases} accent="#f472b6" />
      </Section>

      <Section icon={<Bookmark size={14} />} title="Memory Hook" accent="#34d399">
        <p
          className="text-sm font-medium italic"
          style={{ color: "#34d399" }}
        >
          "{result.memoryHook}"
        </p>
      </Section>

      {result.similarProblems?.length > 0 && (
        <Section icon={<Layers size={14} />} title="Similar Problems" accent="#e879f9">
          <div className="space-y-2">
            {result.similarProblems.map((p, i) => (
              <SimilarCard key={i} problem={p} />
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}
