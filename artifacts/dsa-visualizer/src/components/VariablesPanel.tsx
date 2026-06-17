import { motion, AnimatePresence } from "framer-motion";
import type { Variable } from "@/lib/ai/types";

interface Props {
  variables: Variable[];
}

export function VariablesPanel({ variables }: Props) {
  if (variables.length === 0) {
    return (
      <div className="bg-[#0f172a] rounded-lg border border-slate-700/60 p-4">
        <div className="text-xs text-slate-500 font-mono uppercase tracking-wider mb-2">Variables</div>
        <div className="text-slate-600 text-sm font-mono">—</div>
      </div>
    );
  }

  return (
    <div className="bg-[#0f172a] rounded-lg border border-slate-700/60 p-3">
      <div className="text-xs text-slate-500 font-mono uppercase tracking-wider mb-2">Variables</div>
      <div className="flex flex-wrap gap-2">
        <AnimatePresence>
          {variables.map((v) => (
            <motion.div
              key={v.name}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{
                opacity: 1,
                scale: 1,
                backgroundColor: v.changed ? "rgba(245, 158, 11, 0.15)" : "rgba(30, 41, 59, 0.8)",
                borderColor: v.changed ? "#f59e0b" : "#334155",
              }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 30 }}
              className="border rounded px-2.5 py-1.5 font-mono text-xs"
            >
              <span style={{ color: v.changed ? "#fbbf24" : "#64748b" }}>{v.name}</span>
              <span className="text-slate-600 mx-1">=</span>
              <span
                className="font-bold"
                style={{ color: v.changed ? "#fde68a" : "#e2e8f0" }}
              >
                {v.value === null ? "None" : String(v.value)}
              </span>
              {v.changed && (
                <motion.span
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="ml-1 text-[9px] text-amber-400 font-bold"
                >
                  ●
                </motion.span>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
