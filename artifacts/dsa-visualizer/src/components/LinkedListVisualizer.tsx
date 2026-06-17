import { motion, AnimatePresence } from "framer-motion";
import type { LinkedListState } from "@/lib/ai/types";

interface Props {
  listState: LinkedListState;
}

export function LinkedListVisualizer({ listState }: Props) {
  const { name, nodes, pointers, isDoubly } = listState;

  const pointersByNodeId: Record<string, { name: string; color: string }[]> = {};
  for (const ptr of pointers) {
    if (!pointersByNodeId[ptr.nodeId]) pointersByNodeId[ptr.nodeId] = [];
    pointersByNodeId[ptr.nodeId].push({ name: ptr.name, color: ptr.color });
  }

  return (
    <div className="mb-6">
      <div className="text-xs font-mono text-slate-400 mb-3 uppercase tracking-wider flex items-center gap-2">
        {name}
        {isDoubly && (
          <span className="text-[10px] bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 text-slate-500 normal-case">
            doubly
          </span>
        )}
      </div>

      <div className="flex items-center flex-wrap gap-0">
        {nodes.map((node, idx) => {
          const ptrs = pointersByNodeId[node.id] ?? [];
          const isHighlighted = node.highlighted;
          const nodeBg = isHighlighted ? (node.color ?? "#6366f1") : "#1e293b";
          const nodeBorder = isHighlighted ? (node.color ?? "#6366f1") : "#334155";

          return (
            <div key={node.id} className="flex items-center">
              <div className="flex flex-col items-center">
                {/* Pointer labels above node */}
                <div className="h-7 flex items-end justify-center gap-1 pb-1">
                  <AnimatePresence>
                    {ptrs.map((ptr) => (
                      <motion.div
                        key={ptr.name}
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ type: "spring", stiffness: 500, damping: 30 }}
                        className="flex flex-col items-center"
                      >
                        <span
                          className="text-[10px] font-mono font-bold leading-none"
                          style={{ color: ptr.color }}
                        >
                          {ptr.name}
                        </span>
                        <div
                          className="w-0 h-0 mt-0.5"
                          style={{
                            borderLeft: "3px solid transparent",
                            borderRight: "3px solid transparent",
                            borderTop: `4px solid ${ptr.color}`,
                          }}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Node box */}
                <motion.div
                  layout
                  className="flex rounded border overflow-hidden"
                  style={{
                    borderColor: nodeBorder,
                    boxShadow: isHighlighted ? `0 0 12px ${node.color ?? "#6366f1"}50` : "none",
                  }}
                  animate={{ scale: isHighlighted ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  {/* Value cell */}
                  <div
                    className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold"
                    style={{
                      backgroundColor: nodeBg,
                      color: isHighlighted ? "#fff" : "#e2e8f0",
                    }}
                  >
                    {String(node.value)}
                  </div>
                  {/* Next pointer cell */}
                  <div
                    className="w-5 h-10 flex items-center justify-center border-l"
                    style={{
                      backgroundColor: isHighlighted ? `${node.color ?? "#6366f1"}cc` : "#0f172a",
                      borderColor: nodeBorder,
                    }}
                  >
                    <span className="text-[8px] text-slate-500">→</span>
                  </div>
                </motion.div>

                {/* Index label below */}
                <div className="text-[10px] text-slate-600 font-mono mt-1">{idx}</div>
              </div>

              {/* Arrow connector between nodes */}
              {idx < nodes.length - 1 && (
                <div className="flex flex-col items-center mx-0.5 mt-[-18px]">
                  {isDoubly && (
                    <div className="text-slate-600 text-[10px] leading-none mb-0.5">←</div>
                  )}
                  <svg width="20" height="10" viewBox="0 0 20 10">
                    <line x1="0" y1="5" x2="14" y2="5" stroke="#475569" strokeWidth="1.5" />
                    <polygon points="14,2 20,5 14,8" fill="#475569" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}

        {/* NULL terminator */}
        <div className="flex items-center ml-1 mt-[-18px]">
          <svg width="16" height="10" viewBox="0 0 16 10">
            <line x1="0" y1="5" x2="10" y2="5" stroke="#475569" strokeWidth="1.5" />
            <polygon points="10,2 16,5 10,8" fill="#475569" />
          </svg>
          <span className="text-[11px] font-mono text-slate-600 ml-1">NULL</span>
        </div>
      </div>
    </div>
  );
}
