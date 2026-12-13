import { motion, AnimatePresence } from "framer-motion";
import type { HashMapState } from "@/lib/ai/types";
import {
  SPRING, EASE_OUT, roleHex, INK,
  FLASH_RING, FLASH_RING_OFF, FLASH_TRANSITION,
  useChangeFlash,
} from "@/lib/motion";

interface Props {
  hashMapState: HashMapState;
}

export function HashMapVisualizer({ hashMapState }: Props) {
  const { name, entries } = hashMapState;

  // Previous-step snapshot → entries whose value changed get a ~400ms flash.
  const flash = useChangeFlash(entries.map((e) => `${e.key}:${e.value}`));

  if (entries.length === 0) {
    return (
      <div className="mb-4">
        <div className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          {name} <span style={{ color: "var(--dim)" }}>(empty)</span>
        </div>
        <div className="border px-4 py-3 font-mono text-xs" style={{ borderColor: "rgba(255,255,255,0.1)", color: "var(--dim)", borderStyle: "dashed" }}>
          {"{ }"}
        </div>
      </div>
    );
  }

  return (
    <div className="mb-4">
      <div className="font-mono text-xs mb-2 uppercase tracking-widest" style={{ color: "var(--dim)" }}>
        {name}
      </div>
      <div className="grid gap-1" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))" }}>
        {/* Map keys are unique → stable across steps; layout glides on
            reorder, AnimatePresence fades entries in and out. */}
        <AnimatePresence initial={false}>
          {entries.map((entry, idx) => {
            const isHighlighted = entry.highlighted;
            const isFlash = flash.has(idx);
            return (
              <motion.div
                key={entry.key}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{
                  opacity: 1,
                  scale: isHighlighted ? 1.04 : 1,
                  backgroundColor: isHighlighted ? roleHex.current : "rgba(255,255,255,0.03)",
                  borderColor: isHighlighted ? roleHex.current : "rgba(255,255,255,0.1)",
                  color: isHighlighted ? INK : "rgba(255,255,255,0.7)",
                  boxShadow: isFlash ? FLASH_RING : FLASH_RING_OFF,
                }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{
                  layout: SPRING,
                  opacity: EASE_OUT,
                  scale: SPRING,
                  backgroundColor: EASE_OUT,
                  borderColor: EASE_OUT,
                  color: EASE_OUT,
                  boxShadow: FLASH_TRANSITION,
                }}
                className="border px-2 py-1.5 font-mono text-xs"
                style={{ borderRadius: 1 }}
              >
                <motion.div
                  animate={{ color: isHighlighted ? "rgba(10,10,11,0.55)" : "#94949d" }}
                  transition={EASE_OUT}
                  style={{ fontSize: 9 }}
                >
                  key
                </motion.div>
                <div className="font-bold truncate">{String(entry.key)}</div>
                <motion.div
                  animate={{ color: isHighlighted ? "rgba(10,10,11,0.55)" : "#94949d" }}
                  transition={EASE_OUT}
                  style={{ fontSize: 9 }}
                >
                  val
                </motion.div>
                <div className="truncate">{String(entry.value)}</div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
