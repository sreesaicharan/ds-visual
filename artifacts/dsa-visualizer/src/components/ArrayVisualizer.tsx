import { motion, AnimatePresence } from "framer-motion";
import type { ArrayState } from "@/lib/ai/types";
import {
  SPRING, EASE_OUT, role, roleHex, INK,
  FLASH_RING, FLASH_RING_OFF, FLASH_TRANSITION,
  useChangeFlash,
} from "@/lib/motion";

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

  // Previous-step snapshot → cells whose value changed get a ~400ms flash.
  const flash = useChangeFlash(cells.map((c, i) => `${i}:${c.value}`));

  return (
    <div className="mb-2">
      <div className="font-mono text-sm mb-2 uppercase tracking-widest" style={{ color: "var(--dim)" }}>
        {name}
      </div>
      <div className="flex flex-wrap gap-0 overflow-x-auto pb-1">
        {cells.map((cell, idx) => {
          const ptrs = pointersByIndex[idx] ?? [];
          const isHighlighted = cell.highlighted;
          const isFlash = flash.has(idx);

          return (
            <div key={idx} className="flex flex-col items-center flex-shrink-0">
              <div className="font-mono mb-1.5 w-16 text-center" style={{ color: "var(--dim)", fontSize: 11 }}>
                {idx}
              </div>
              <motion.div
                layout
                className="w-16 h-16 flex items-center justify-center font-mono font-bold border"
                animate={{
                  scale: isHighlighted ? 1.1 : 1,
                  backgroundColor: isHighlighted ? roleHex.current : "rgba(255,255,255,0)",
                  borderColor: isHighlighted ? roleHex.current : "rgba(255,255,255,0.14)",
                  color: isHighlighted ? INK : "rgba(255,255,255,0.65)",
                  boxShadow: isFlash ? FLASH_RING : FLASH_RING_OFF,
                }}
                transition={{
                  layout: SPRING,
                  scale: SPRING,
                  backgroundColor: EASE_OUT,
                  borderColor: EASE_OUT,
                  color: EASE_OUT,
                  boxShadow: FLASH_TRANSITION,
                }}
                style={{ fontSize: 19, borderRadius: 1 }}
              >
                {String(cell.value)}
              </motion.div>
              <div className="h-7 flex flex-col items-center justify-start pt-1 gap-0.5">
                <AnimatePresence>
                  {ptrs.map((ptr) => (
                    <motion.div
                      key={ptr.name}
                      // Shared layout id → the arrow glides when the pointer
                      // moves between cells; stacking pushes siblings down.
                      layoutId={`arr:${name}:${ptr.name}`}
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ ...SPRING, opacity: EASE_OUT }}
                      className="flex flex-col items-center"
                    >
                      <div
                        className="w-0 h-0"
                        style={{
                          borderLeft: "3px solid transparent",
                          borderRight: "3px solid transparent",
                          borderBottom: `4px solid ${role.pointer}`,
                        }}
                      />
                      <span className="font-mono font-bold leading-none" style={{ color: role.pointer, fontSize: 9 }}>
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
