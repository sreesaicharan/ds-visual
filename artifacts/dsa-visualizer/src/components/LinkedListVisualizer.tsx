import { motion, AnimatePresence } from "framer-motion";
import type { LinkedListState } from "@/lib/ai/types";

interface Props {
  listState: LinkedListState;
}

export function LinkedListVisualizer({ listState }: Props) {
  const { name, nodes, pointers, isDoubly } = listState;

  const pointersByNodeId: Record<string, { name: string }[]> = {};
  for (const ptr of pointers) {
    if (!pointersByNodeId[ptr.nodeId]) pointersByNodeId[ptr.nodeId] = [];
    pointersByNodeId[ptr.nodeId].push({ name: ptr.name });
  }

  return (
    <div className="mb-4">
      <div className="font-mono text-xs mb-3 uppercase tracking-widest flex items-center gap-2" style={{ color: "rgba(255,255,255,0.35)" }}>
        {name}
        {isDoubly && (
          <span className="border px-1 font-mono" style={{ borderColor: "rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.3)", fontSize: 9 }}>
            doubly
          </span>
        )}
      </div>

      <div className="flex items-center flex-wrap gap-0">
        {nodes.map((node, idx) => {
          const ptrs = pointersByNodeId[node.id] ?? [];
          const isHighlighted = node.highlighted;

          return (
            <div key={node.id} className="flex items-center">
              <div className="flex flex-col items-center">
                {/* Pointer labels */}
                <div className="h-6 flex items-end justify-center gap-1 pb-1">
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
                        <span className="font-mono font-bold leading-none" style={{ color: isHighlighted ? "#fff" : "rgba(255,255,255,0.6)", fontSize: 9 }}>
                          {ptr.name}
                        </span>
                        <div
                          className="w-0 h-0 mt-0.5"
                          style={{
                            borderLeft: "3px solid transparent",
                            borderRight: "3px solid transparent",
                            borderTop: `4px solid ${isHighlighted ? "#fff" : "rgba(255,255,255,0.4)"}`,
                          }}
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Node */}
                <motion.div
                  layout
                  className="flex border overflow-hidden"
                  style={{
                    borderColor: isHighlighted ? "#fff" : "rgba(255,255,255,0.15)",
                  }}
                  animate={{ scale: isHighlighted ? 1.08 : 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                >
                  <div
                    className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold"
                    style={{
                      backgroundColor: isHighlighted ? "#fff" : "transparent",
                      color: isHighlighted ? "#000" : "rgba(255,255,255,0.7)",
                    }}
                  >
                    {String(node.value)}
                  </div>
                  <div
                    className="w-4 h-10 flex items-center justify-center border-l"
                    style={{
                      backgroundColor: isHighlighted ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.03)",
                      borderColor: isHighlighted ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.1)",
                    }}
                  >
                    <span className="font-mono" style={{ color: isHighlighted ? "rgba(0,0,0,0.6)" : "rgba(255,255,255,0.25)", fontSize: 9 }}>→</span>
                  </div>
                </motion.div>

                <div className="font-mono mt-1" style={{ color: "rgba(255,255,255,0.18)", fontSize: 9 }}>{idx}</div>
              </div>

              {idx < nodes.length - 1 && (
                <div className="flex flex-col items-center mx-0.5 mt-[-16px]">
                  {isDoubly && <div className="font-mono leading-none mb-0.5" style={{ color: "rgba(255,255,255,0.25)", fontSize: 9 }}>←</div>}
                  <svg width="18" height="8" viewBox="0 0 18 8">
                    <line x1="0" y1="4" x2="12" y2="4" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />
                    <polygon points="12,1 18,4 12,7" fill="rgba(255,255,255,0.25)" />
                  </svg>
                </div>
              )}
            </div>
          );
        })}

        <div className="flex items-center ml-1 mt-[-16px]">
          <svg width="14" height="8" viewBox="0 0 14 8">
            <line x1="0" y1="4" x2="8" y2="4" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
            <polygon points="8,1 14,4 8,7" fill="rgba(255,255,255,0.2)" />
          </svg>
          <span className="font-mono ml-1" style={{ color: "rgba(255,255,255,0.25)", fontSize: 10 }}>NULL</span>
        </div>
      </div>
    </div>
  );
}
