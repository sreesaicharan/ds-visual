import { motion, AnimatePresence } from "framer-motion";
import type { LinkedListState } from "@/lib/ai/types";
import {
  SPRING, EASE_OUT, role, roleHex, INK,
  FLASH_RING, FLASH_RING_OFF, FLASH_TRANSITION,
  useChangeFlash,
} from "@/lib/motion";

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

  // Previous-step snapshot → nodes whose value changed get a ~400ms flash.
  const flash = useChangeFlash(nodes.map((n) => `${n.id}:${n.value}`));

  return (
    <div className="mb-4">
      <div className="font-mono text-xs mb-3 uppercase tracking-widest flex items-center gap-2" style={{ color: "var(--dim)" }}>
        {name}
        {isDoubly && (
          <span className="border px-1 font-mono" style={{ borderColor: "rgba(255,255,255,0.15)", color: "var(--dim)", fontSize: 9 }}>
            doubly
          </span>
        )}
      </div>

      <div className="flex items-center flex-wrap gap-0">
        {nodes.map((node, idx) => {
          const ptrs = pointersByNodeId[node.id] ?? [];
          const isHighlighted = node.highlighted;
          const isFlash = flash.has(idx);
          const nextHighlighted = nodes[idx + 1]?.highlighted ?? false;
          const edgeHot = isHighlighted || nextHighlighted;

          return (
            <div key={node.id} className="flex items-center">
              <div className="flex flex-col items-center">
                {/* Pointer labels */}
                <div className="h-6 flex items-end justify-center gap-1 pb-1">
                  <AnimatePresence>
                    {ptrs.map((ptr) => (
                      <motion.div
                        key={ptr.name}
                        // Shared layout id → the label glides when the pointer
                        // hops nodes; stacking pushes siblings aside smoothly.
                        layoutId={`ll:${name}:${ptr.name}`}
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ ...SPRING, opacity: EASE_OUT }}
                        className="flex flex-col items-center"
                      >
                        <span className="font-mono font-bold leading-none" style={{ color: role.pointer, fontSize: 9 }}>
                          {ptr.name}
                        </span>
                        <div
                          className="w-0 h-0 mt-0.5"
                          style={{
                            borderLeft: "3px solid transparent",
                            borderRight: "3px solid transparent",
                            borderTop: `4px solid ${role.pointer}`,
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
                  animate={{
                    scale: isHighlighted ? 1.08 : 1,
                    borderColor: isHighlighted ? roleHex.current : "rgba(255,255,255,0.15)",
                    boxShadow: isFlash ? FLASH_RING : FLASH_RING_OFF,
                  }}
                  transition={{ layout: SPRING, scale: SPRING, borderColor: EASE_OUT, boxShadow: FLASH_TRANSITION }}
                >
                  <motion.div
                    className="w-10 h-10 flex items-center justify-center font-mono text-sm font-bold"
                    animate={{
                      backgroundColor: isHighlighted ? roleHex.current : "rgba(255,255,255,0)",
                      color: isHighlighted ? INK : "rgba(255,255,255,0.7)",
                    }}
                    transition={{ backgroundColor: EASE_OUT, color: EASE_OUT }}
                  >
                    {String(node.value)}
                  </motion.div>
                  <motion.div
                    className="w-4 h-10 flex items-center justify-center border-l"
                    animate={{
                      backgroundColor: isHighlighted ? "rgba(251,191,36,0.28)" : "rgba(255,255,255,0.03)",
                      borderColor: isHighlighted ? "rgba(251,191,36,0.55)" : "rgba(255,255,255,0.1)",
                      color: isHighlighted ? "rgba(10,10,11,0.75)" : "rgba(255,255,255,0.25)",
                    }}
                    transition={{ backgroundColor: EASE_OUT, borderColor: EASE_OUT, color: EASE_OUT }}
                  >
                    <span className="font-mono" style={{ fontSize: 9 }}>→</span>
                  </motion.div>
                </motion.div>

                <div className="font-mono mt-1" style={{ color: "var(--dim)", fontSize: 10 }}>{idx}</div>
              </div>

              {idx < nodes.length - 1 && (
                <div className="flex flex-col items-center mx-0.5 mt-[-16px]">
                  {isDoubly && <div className="font-mono leading-none mb-0.5" style={{ color: "rgba(255,255,255,0.25)", fontSize: 9 }}>←</div>}
                  <svg width="18" height="8" viewBox="0 0 18 8">
                    <motion.line
                      x1="0" y1="4" x2="12" y2="4" strokeWidth="1.5"
                      animate={{ stroke: edgeHot ? roleHex.current : "rgba(255,255,255,0.25)" }}
                      transition={EASE_OUT}
                    />
                    <motion.polygon
                      points="12,1 18,4 12,7"
                      animate={{ fill: edgeHot ? roleHex.current : "rgba(255,255,255,0.25)" }}
                      transition={EASE_OUT}
                    />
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
          <span className="font-mono ml-1" style={{ color: "var(--dim)", fontSize: 10 }}>NULL</span>
        </div>
      </div>
    </div>
  );
}
