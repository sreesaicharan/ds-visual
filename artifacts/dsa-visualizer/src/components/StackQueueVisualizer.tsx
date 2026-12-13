import { motion, AnimatePresence } from "framer-motion";
import type { StackState, QueueState } from "@/lib/ai/types";
import {
  SPRING, EASE_OUT, roleHex, INK,
  FLASH_RING, FLASH_RING_OFF, FLASH_TRANSITION,
  useChangeFlash,
} from "@/lib/motion";

export function StackVisualizer({ stackState }: { stackState: StackState }) {
  const { name, items, lastAction } = stackState;
  const reversed = [...items].reverse();

  // Previous-step snapshot → slots whose value changed get a ~400ms flash.
  const flash = useChangeFlash(items.map((it, i) => `${i}:${it.value}`));

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          {name}
        </p>
        {lastAction && (
          <span className="font-mono border px-1" style={{ borderColor: "rgba(255,255,255,0.25)", color: "var(--dim)", fontSize: 9 }}>
            {lastAction.toUpperCase()}
          </span>
        )}
      </div>

      <div className="border inline-flex flex-col items-stretch" style={{ borderColor: "rgba(255,255,255,0.15)", minWidth: 90, background: "rgba(255,255,255,0.02)" }}>
        <div className="font-mono text-center py-1 border-b" style={{ borderColor: "rgba(255,255,255,0.1)", color: "var(--dim)", fontSize: 9 }}>
          TOP
        </div>

        {reversed.length === 0 ? (
          <div className="px-6 py-3 font-mono text-xs text-center" style={{ color: "var(--dim)" }}>
            (empty)
          </div>
        ) : (
          <AnimatePresence>
            {reversed.map((item, i) => {
              const isTop = i === 0;
              // Bottom-up slot index is stable under push/pop at the top, so
              // only the entering/leaving item animates — not the whole stack.
              const slot = items.length - 1 - i;
              const isFlash = flash.has(slot);
              return (
                <motion.div
                  key={`s-${slot}`}
                  layout
                  // Enter from above (push), leave through the top (pop) —
                  // the exact reverse when scrubbing backwards.
                  initial={{ opacity: 0, y: -14 }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    backgroundColor: isTop ? roleHex.current : "rgba(255,255,255,0)",
                    color: isTop ? INK : "rgba(255,255,255,0.6)",
                    fontWeight: isTop ? 700 : 400,
                    boxShadow: isFlash ? FLASH_RING : FLASH_RING_OFF,
                  }}
                  exit={{ opacity: 0, y: -14 }}
                  transition={{
                    layout: SPRING,
                    opacity: EASE_OUT,
                    y: EASE_OUT,
                    backgroundColor: EASE_OUT,
                    color: EASE_OUT,
                    fontWeight: EASE_OUT,
                    boxShadow: FLASH_TRANSITION,
                  }}
                  className="flex items-center justify-center font-mono text-sm border-b"
                  style={{ padding: "7px 20px", borderColor: "rgba(255,255,255,0.08)" }}
                >
                  {String(item.value)}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        <div className="font-mono text-center py-1" style={{ color: "var(--dim)", fontSize: 9 }}>
          BTM
        </div>
      </div>
    </div>
  );
}

export function QueueVisualizer({ queueState }: { queueState: QueueState }) {
  const { name, items, lastAction } = queueState;

  // Previous-step snapshot → slots whose value changed get a ~400ms flash.
  const flash = useChangeFlash(items.map((it, i) => `${i}:${it.value}`));

  // value + occurrence keeps keys stable across enqueue (back) and mostly
  // across dequeue (front) — far better than positional indices, which
  // re-keyed every item on any change.
  const occ: Record<string, number> = {};
  const keyed = items.map((item) => {
    const v = String(item.value);
    const k = `${v}#${occ[v] ?? 0}`;
    occ[v] = (occ[v] ?? 0) + 1;
    return { item, k };
  });

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "var(--dim)" }}>
          {name}
        </p>
        {lastAction && (
          <span className="font-mono border px-1" style={{ borderColor: "rgba(255,255,255,0.25)", color: "var(--dim)", fontSize: 9 }}>
            {lastAction.toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex items-center gap-0">
        <div className="font-mono" style={{ color: "var(--dim)", fontSize: 10, marginRight: 4 }}>OUT←</div>

        <div className="border inline-flex flex-row" style={{ borderColor: "rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.02)" }}>
          {items.length === 0 ? (
            <div className="px-8 py-2 font-mono text-xs" style={{ color: "var(--dim)" }}>
              (empty)
            </div>
          ) : (
            <AnimatePresence>
              {keyed.map(({ item, k }, i) => {
                const isFront = i === 0;
                const isFlash = flash.has(i);
                return (
                  <motion.div
                    key={k}
                    layout
                    // Slides in from the IN side, exits toward the OUT side —
                    // reversed automatically when scrubbing backwards.
                    initial={{ opacity: 0, x: 14 }}
                    animate={{
                      opacity: 1,
                      x: 0,
                      backgroundColor: isFront ? roleHex.current : "rgba(255,255,255,0)",
                      color: isFront ? INK : "rgba(255,255,255,0.6)",
                      fontWeight: isFront ? 700 : 400,
                      boxShadow: isFlash ? FLASH_RING : FLASH_RING_OFF,
                    }}
                    exit={{ opacity: 0, x: -14 }}
                    transition={{
                      layout: SPRING,
                      opacity: EASE_OUT,
                      x: EASE_OUT,
                      backgroundColor: EASE_OUT,
                      color: EASE_OUT,
                      fontWeight: EASE_OUT,
                      boxShadow: FLASH_TRANSITION,
                    }}
                    className="flex items-center justify-center font-mono text-sm border-r"
                    style={{ width: 44, height: 40, borderColor: "rgba(255,255,255,0.1)" }}
                  >
                    {String(item.value)}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        <div className="font-mono" style={{ color: "var(--dim)", fontSize: 10, marginLeft: 4 }}>←IN</div>
      </div>
    </div>
  );
}
