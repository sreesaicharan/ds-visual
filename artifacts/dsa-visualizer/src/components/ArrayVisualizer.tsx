import { motion, AnimatePresence } from "framer-motion";
import type { ArrayState } from "@/lib/ai/types";

interface Props {
  arrayState: ArrayState;
}

export function ArrayVisualizer({ arrayState }: Props) {
  const { name, cells, pointers } = arrayState;

  const pointersByIndex: Record<number, { name: string; color: string }[]> = {};
  for (const ptr of pointers) {
    if (!pointersByIndex[ptr.index]) pointersByIndex[ptr.index] = [];
    pointersByIndex[ptr.index].push({ name: ptr.name, color: ptr.color });
  }

  return (
    <div className="mb-2">
      <div className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
        {name}
      </div>
      <div className="flex flex-wrap gap-0 overflow-x-auto pb-1">
        {cells.map((cell, idx) => {
          const ptrs = pointersByIndex[idx] ?? [];
          const isHighlighted = cell.highlighted;

          return (
            <div key={idx} className="flex flex-col items-center flex-shrink-0">
              <div className="font-mono mb-1 w-10 text-center" style={{ color: "rgba(255,255,255,0.2)", fontSize: 9 }}>
                {idx}
              </div>
              <motion.div
                layout
                className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold border"
                style={{
                  backgroundColor: isHighlighted ? "#fff" : "transparent",
                  borderColor: isHighlighted ? "#fff" : "rgba(255,255,255,0.14)",
                  color: isHighlighted ? "#000" : "rgba(255,255,255,0.65)",
                  fontSize: 13,
                  borderRadius: 1,
                }}
                animate={{ scale: isHighlighted ? 1.1 : 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
              >
                {String(cell.value)}
              </motion.div>
              <div className="h-7 flex flex-col items-center justify-start pt-1 gap-0.5">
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
                          borderLeft: "3px solid transparent",
                          borderRight: "3px solid transparent",
                          borderBottom: "4px solid rgba(255,255,255,0.7)",
                        }}
                      />
                      <span className="font-mono font-bold leading-none" style={{ color: "rgba(255,255,255,0.7)", fontSize: 9 }}>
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
