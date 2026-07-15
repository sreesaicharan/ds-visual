import { motion, AnimatePresence } from "framer-motion";
import type { Variable } from "@/lib/ai/types";

interface Props {
  variables: Variable[];
}

export function VariablesPanel({ variables }: Props) {
  if (variables.length === 0) return null;

  return (
    <div className="border p-3" style={{ background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.08)" }}>
      <div className="font-mono text-xs uppercase tracking-widest mb-2" style={{ color: "rgba(255,255,255,0.25)" }}>
        $ vars
      </div>
      <div className="flex flex-wrap gap-1.5">
        <AnimatePresence>
          {variables.map((v) => (
            <motion.div
              key={v.name}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: 1,
                scale: 1,
                backgroundColor: v.changed ? "rgba(255,255,255,0.92)" : "transparent",
                borderColor: v.changed ? "#fff" : "rgba(255,255,255,0.12)",
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="border px-2 py-1 font-mono text-xs flex items-center gap-1.5"
              style={{ borderRadius: 1 }}
            >
              <span style={{ color: v.changed ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.3)" }}>{v.name}</span>
              <span style={{ color: v.changed ? "rgba(0,0,0,0.4)" : "rgba(255,255,255,0.2)" }}>=</span>
              <span className="font-bold" style={{ color: v.changed ? "#000" : "rgba(255,255,255,0.85)" }}>
                {v.value === null ? "None" : String(v.value)}
              </span>
              {v.changed && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-black font-bold"
                  style={{ fontSize: 10 }}
                >
                  *
                </motion.span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
