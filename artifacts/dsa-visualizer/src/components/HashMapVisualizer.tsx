import { motion } from "framer-motion";
import type { HashMapState } from "@/lib/ai/types";

interface Props {
  hashMapState: HashMapState;
}

export function HashMapVisualizer({ hashMapState }: Props) {
  const { name, entries } = hashMapState;

  if (entries.length === 0) {
    return (
      <div className="mb-6">
        <div className="text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">
          {name} <span className="text-slate-600 normal-case">(empty)</span>
        </div>
        <div className="border border-dashed border-slate-700 rounded px-4 py-3 text-slate-600 text-sm font-mono">
          &#123; &#125;
        </div>
      </div>
    );
  }

  return (
    <div className="mb-6">
      <div className="text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">
        {name}
      </div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))" }}>
        {entries.map((entry, idx) => {
          const isHighlighted = entry.highlighted;
          const bg = isHighlighted ? (entry.color ?? "#6366f1") : "#1e293b";
          const border = isHighlighted ? (entry.color ?? "#6366f1") : "#334155";

          return (
            <motion.div
              key={`${entry.key}-${idx}`}
              layout
              className="rounded border px-2 py-1.5 font-mono text-xs"
              style={{
                backgroundColor: bg,
                borderColor: border,
                color: isHighlighted ? "#fff" : "#e2e8f0",
                boxShadow: isHighlighted ? `0 0 10px ${entry.color ?? "#6366f1"}50` : "none",
              }}
              animate={{ scale: isHighlighted ? 1.05 : 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <span className="text-slate-400 text-[10px]">key</span>
              <div className="font-bold truncate">{String(entry.key)}</div>
              <span className="text-slate-400 text-[10px]">val</span>
              <div className="truncate">{String(entry.value)}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
