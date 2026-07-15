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
    <div className="mb-2">
      <div
        className="text-xs font-mono mb-2 uppercase tracking-wider"
        style={{ color: "#14b8a6" }}
      >
        {name}
      </div>
      <div className="flex flex-wrap gap-0 overflow-x-auto pb-1">
        {cells.map((cell, idx) => {
          const ptrs = pointersByIndex[idx] ?? [];
          const isHighlighted = cell.highlighted;
          const cellBg = isHighlighted
            ? (cell.color ?? "#14b8a6")
            : "rgba(255,255,255,0.04)";
          const borderColor = isHighlighted
            ? (cell.color ?? "#14b8a6")
            : "rgba(255,255,255,0.1)";

          return (
            <div key={idx} className="flex flex-col items-center flex-shrink-0">
              <div
                className="text-xs font-mono mb-1 w-10 text-center"
                style={{ color: "rgba(255,255,255,0.2)", fontSize: 10 }}
              >
                {idx}
              </div>
              <motion.div
                layout
                className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold border rounded"
                style={{
                  backgroundColor: cellBg,
                  borderColor,
                  color: isHighlighted ? "#fff" : "rgba(255,255,255,0.65)",
                  boxShadow: isHighlighted
                    ? `0 0 14px ${cell.color ?? "#14b8a6"}70`
                    : "none",
                  fontSize: 13,
                }}
                animate={{
                  scale: isHighlighted ? 1.12 : 1,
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
