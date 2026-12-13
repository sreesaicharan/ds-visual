import type { AnalysisResult, SimilarProblem } from "@/lib/ai/types";
import { Brain, Clock, Lightbulb, AlertTriangle, Shield, Bookmark, Layers } from "lucide-react";

interface Props {
  result: AnalysisResult;
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="border p-3" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
      <div className="flex items-center gap-2 mb-2.5">
        <span style={{ color: "var(--dim)" }}>{icon}</span>
        <span className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          {title}
        </span>
      </div>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 font-mono text-xs" style={{ color: "rgba(255,255,255,0.55)" }}>
          <span className="flex-shrink-0" style={{ color: "var(--dim)" }}>›</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

const DIFF_STYLE: Record<string, { border: string; color: string }> = {
  Easy: { border: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.5)" },
  Medium: { border: "rgba(255,255,255,0.35)", color: "rgba(255,255,255,0.65)" },
  Hard: { border: "rgba(255,255,255,0.55)", color: "rgba(255,255,255,0.85)" },
};

function SimilarCard({ problem }: { problem: SimilarProblem }) {
  const ds = DIFF_STYLE[problem.difficulty] ?? DIFF_STYLE["Medium"];
  return (
    <div className="border p-2.5" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
      <div className="flex items-start justify-between gap-2 mb-1">
        <span className="font-mono text-xs font-semibold" style={{ color: "rgba(255,255,255,0.8)" }}>{problem.title}</span>
        <span className="font-mono border px-1 flex-shrink-0" style={{ borderColor: ds.border, color: ds.color, fontSize: 9 }}>
          {problem.difficulty[0]}
        </span>
      </div>
      <span className="font-mono border px-1" style={{ borderColor: "rgba(255,255,255,0.15)", color: "var(--dim)", fontSize: 9 }}>
        {problem.pattern}
      </span>
      <p className="font-mono text-xs mt-1.5" style={{ color: "var(--dim)" }}>{problem.why}</p>
    </div>
  );
}

export function MetadataPanel({ result }: Props) {
  return (
    <div className="space-y-2">
      {/* Pattern header */}
      <div className="border p-3" style={{ borderColor: "rgba(255,255,255,0.2)" }}>
        <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
          <span className="font-mono text-sm font-bold" style={{ color: "#fff" }}>{result.pattern}</span>
          <div className="flex gap-1.5 flex-wrap">
            {result.complexity && (
              <>
                <span className="font-mono border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.6)", fontSize: 10 }}>
                  T: {result.complexity.time}
                </span>
                <span className="font-mono border px-2 py-0.5" style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.6)", fontSize: 10 }}>
                  S: {result.complexity.space}
                </span>
              </>
            )}
          </div>
        </div>
        <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>{result.patternExplanation}</p>
      </div>

      <Section icon={<Brain size={12} />} title="Intuition">
        <p className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>{result.intuition}</p>
      </Section>

      <Section icon={<Clock size={12} />} title="Complexity">
        {result.complexity ? (
          <div className="space-y-1.5">
            {[["Time", result.complexity.time], ["Space", result.complexity.space]].map(([label, val]) => (
              <div key={label} className="flex items-center gap-3">
                <span className="font-mono text-xs w-10" style={{ color: "var(--dim)" }}>{label}</span>
                <code className="font-mono text-xs font-bold" style={{ color: "#fff" }}>{val}</code>
              </div>
            ))}
            <p className="font-mono text-xs mt-1" style={{ color: "var(--dim)" }}>{result.complexity.explanation}</p>
          </div>
        ) : (
          <p className="font-mono text-xs" style={{ color: "var(--dim)" }}>Complexity wasn't recorded for this session.</p>
        )}
      </Section>

      <Section icon={<Lightbulb size={12} />} title="Key Insights">
        <BulletList items={result.keyInsights} />
      </Section>

      <Section icon={<AlertTriangle size={12} />} title="Common Mistakes">
        <BulletList items={result.commonMistakes} />
      </Section>

      <Section icon={<Shield size={12} />} title="Edge Cases">
        <BulletList items={result.edgeCases} />
      </Section>

      <Section icon={<Bookmark size={12} />} title="Memory Hook">
        <p className="font-mono text-xs italic" style={{ color: "rgba(255,255,255,0.7)" }}>"{result.memoryHook}"</p>
      </Section>

      {result.similarProblems?.length > 0 && (
        <Section icon={<Layers size={12} />} title="Similar Problems">
          <div className="space-y-2">
            {result.similarProblems.map((p, i) => <SimilarCard key={i} problem={p} />)}
          </div>
        </Section>
      )}
    </div>
  );
}
