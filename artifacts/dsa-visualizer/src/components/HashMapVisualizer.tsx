import { motion } from "framer-motion";
import type { HashMapState } from "@/lib/ai/types";

interface Props {
  hashMapState: HashMapState;
}

export function HashMapVisualizer({ hashMapState }: Props) {
  const { name, entries } = hashMapState;

  if (entries.length === 0) {
    return (
      <div className="mb-4">
        <div className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
          {name} <span style={{ color: "rgba(255,255,255,0.2)" }}>(empty)</span>
        </div>
        <div className="border px-4 py-3 font-mono text-xs" style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.2)", borderStyle: "dashed" }}>
          {"{ }"}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <div className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
        {name}
      </div>
      <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))" }}>
        {entries.map((entry, idx) => {
          const isHighlighted = entry.highlighted;
          return (
            <motion.div
              key={`${entry.key}-${idx}`}
              layout
              className="border px-2 py-1.5 font-mono text-xs"
              style={{
                backgroundColor: isHighlighted ? "#fff" : "rgba(255,255,255,0.03)",
                borderColor: isHighlighted ? "#fff" : "rgba(255,255,255,0.1)",
                color: isHighlighted ? "#000" : "rgba(255,255,255,0.7)",
                borderRadius: 1,
              }}
              animate={{ scale: isHighlighted ? 1.04 : 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
            >
              <div style={{ color: isHighlighted ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.25)", fontSize: 9 }}>key</div>
              <div className="font-bold truncate">{String(entry.key)}</div>
              <div style={{ color: isHighlighted ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.25)", fontSize: 9 }}>val</div>
              <div className="truncate">{String(entry.value)}</div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
