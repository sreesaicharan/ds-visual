import type { AnalysisResult } from "@/lib/ai/types";
import { Brain, Clock, Database, Lightbulb, AlertTriangle, Shield, Bookmark } from "lucide-react";

interface Props {
  result: AnalysisResult;
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="bg-slate-800/50 border border-slate-700/40 rounded-lg p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-indigo-400">{icon}</span>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{title}</span>
      </div>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex gap-2 text-sm text-slate-300">
          <span className="text-indigo-500 mt-0.5 flex-shrink-0">›</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function MetadataPanel({ result }: Props) {
  return (
    <div className="space-y-3">
      <div className="bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-lg p-4">
        <div className="flex items-center justify-between mb-1">
          <span className="text-lg font-bold text-indigo-300">{result.pattern}</span>
          <div className="flex gap-2">
            <span className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-0.5 font-mono text-emerald-400">
              {result.complexity.time}
            </span>
            <span className="text-xs bg-slate-800 border border-slate-700 rounded px-2 py-0.5 font-mono text-blue-400">
              {result.complexity.space}
            </span>
          </div>
        </div>
        <p className="text-sm text-slate-400">{result.patternExplanation}</p>
      </div>

      <Section icon={<Brain size={14} />} title="Intuition">
        <p className="text-sm text-slate-300">{result.intuition}</p>
      </Section>

      <Section icon={<Clock size={14} />} title="Complexity">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 w-12">Time:</span>
            <code className="text-emerald-400 font-mono">{result.complexity.time}</code>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-slate-500 w-12">Space:</span>
            <code className="text-blue-400 font-mono">{result.complexity.space}</code>
          </div>
          <p className="text-xs text-slate-500 mt-1">{result.complexity.explanation}</p>
        </div>
      </Section>

      <Section icon={<Lightbulb size={14} />} title="Key Insights">
        <BulletList items={result.keyInsights} />
      </Section>

      <Section icon={<AlertTriangle size={14} />} title="Common Mistakes">
        <BulletList items={result.commonMistakes} />
      </Section>

      <Section icon={<Shield size={14} />} title="Edge Cases">
        <BulletList items={result.edgeCases} />
      </Section>

      <Section icon={<Bookmark size={14} />} title="Memory Hook">
        <p className="text-sm text-indigo-300 font-medium italic">"{result.memoryHook}"</p>
      </Section>
    </div>
  );
}
