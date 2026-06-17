import { motion, AnimatePresence } from "framer-motion";
import type { ArrayState } from "@/lib/ai/types";

interface Props {
  arrayState: ArrayState;
}

const POINTER_COLORS: Record<string, string> = {};

export function ArrayVisualizer({ arrayState }: Props) {
  const { name, cells, pointers } = arrayState;

  const pointersByIndex: Record<number, { name: string; color: string }[]> = {};
  for (const ptr of pointers) {
    if (!pointersByIndex[ptr.index]) pointersByIndex[ptr.index] = [];
    pointersByIndex[ptr.index].push({ name: ptr.name, color: ptr.color });
    POINTER_COLORS[ptr.name] = ptr.color;
  }

  return (
    <div className="mb-6">
      <div className="text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">
        {name}
      </div>
      <div className="flex flex-wrap gap-0">
        {cells.map((cell, idx) => {
          const ptrs = pointersByIndex[idx] ?? [];
          const isHighlighted = cell.highlighted;
          const cellBg = isHighlighted
            ? (cell.color ?? "#6366f1")
            : "#1e293b";

          return (
            <div key={idx} className="flex flex-col items-center">
              <div className="text-xs text-slate-500 font-mono mb-1 w-10 text-center">
                {idx}
              </div>
              <motion.div
                layout
                className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold border rounded"
                style={{
                  backgroundColor: cellBg,
                  borderColor: isHighlighted ? (cell.color ?? "#6366f1") : "#334155",
                  color: isHighlighted ? "#fff" : "#e2e8f0",
                  boxShadow: isHighlighted ? `0 0 12px ${cell.color ?? "#6366f1"}60` : "none",
                }}
                animate={{
                  scale: isHighlighted ? 1.1 : 1,
                }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                {String(cell.value)}
              </motion.div>
              <div className="h-8 flex flex-col items-center justify-start pt-1 gap-0.5">
                <AnimatePresence>
                  {ptrs.map((ptr) => (
                    <motion.div
                      key={ptr.name}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ type: "spring", stiffness: 500, damping: 30 }}
                      className="flex flex-col items-center"
                    >
                      <div
                        className="w-0 h-0"
                        style={{
                          borderLeft: "4px solid transparent",
                          borderRight: "4px solid transparent",
                          borderBottom: `5px solid ${ptr.color}`,
                        }}
                      />
                      <span
                        className="text-[10px] font-mono font-bold leading-none"
                        style={{ color: ptr.color }}
                      >
                        {ptr.name}
                      </span>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
