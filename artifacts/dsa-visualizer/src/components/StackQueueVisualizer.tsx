import { motion, AnimatePresence } from "framer-motion";
import type { StackState, QueueState } from "@/lib/ai/types";

export function StackVisualizer({ stackState }: { stackState: StackState }) {
  const { name, items, lastAction } = stackState;
  const reversed = [...items].reverse();

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
          {name}
        </p>
        {lastAction && (
          <span className="font-mono border px-1" style={{ borderColor: "rgba(255,255,255,0.25)", color: "rgba(255,255,255,0.5)", fontSize: 9 }}>
            {lastAction.toUpperCase()}
          </span>
        )}
      </div>

      <div className="border inline-flex flex-col items-stretch" style={{ borderColor: "rgba(255,255,255,0.15)", minWidth: 90, background: "rgba(255,255,255,0.02)" }}>
        <div className="font-mono text-center py-1 border-b" style={{ borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.2)", fontSize: 9 }}>
          TOP
        </div>

        {reversed.length === 0 ? (
          <div className="px-6 py-3 font-mono text-xs text-center" style={{ color: "rgba(255,255,255,0.18)" }}>
            (empty)
          </div>
        ) : (
          <AnimatePresence>
            {reversed.map((item, i) => {
              const isTop = i === 0;
              return (
                <motion.div
                  key={`${item.value}-${i}`}
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="flex items-center justify-center font-mono text-sm border-b"
                  style={{
                    padding: "7px 20px",
                    background: isTop ? "#fff" : "transparent",
                    borderColor: "rgba(255,255,255,0.08)",
                    color: isTop ? "#000" : "rgba(255,255,255,0.6)",
                    fontWeight: isTop ? 700 : 400,
                  }}
                >
                  {String(item.value)}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        <div className="font-mono text-center py-1" style={{ color: "rgba(255,255,255,0.15)", fontSize: 9 }}>
          BTM
        </div>
      </div>
    </div>
  );
}

export function QueueVisualizer({ queueState }: { queueState: QueueState }) {
  const { name, items, lastAction } = queueState;

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="font-mono text-xs uppercase tracking-widest" style={{ color: "rgba(255,255,255,0.35)" }}>
          {name}
        </p>
        {lastAction && (
          <span className="font-mono border px-1" style={{ borderColor: "rgba(255,255,255,0.25)", color: "rgba(255,255,255,0.5)", fontSize: 9 }}>
            {lastAction.toUpperCase()}
          </span>
        )}
      </div>

      <div className="flex items-center gap-0">
        <div className="font-mono" style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, marginRight: 4 }}>OUT←</div>

        <div className="border inline-flex flex-row" style={{ borderColor: "rgba(255,255,255,0.15)", background: "rgba(255,255,255,0.02)" }}>
          {items.length === 0 ? (
            <div className="px-8 py-2 font-mono text-xs" style={{ color: "rgba(255,255,255,0.18)" }}>
              (empty)
            </div>
          ) : (
            <AnimatePresence>
              {items.map((item, i) => {
                const isFront = i === 0;
                return (
                  <motion.div
                    key={`${item.value}-${i}`}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.15 }}
                    className="flex items-center justify-center font-mono text-sm border-r"
                    style={{
                      width: 44, height: 40,
                      background: isFront ? "#fff" : "transparent",
                      borderColor: "rgba(255,255,255,0.1)",
                      color: isFront ? "#000" : "rgba(255,255,255,0.6)",
                      fontWeight: isFront ? 700 : 400,
                    }}
                  >
                    {String(item.value)}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          )}
        </div>

        <div className="font-mono" style={{ color: "rgba(255,255,255,0.3)", fontSize: 10, marginLeft: 4 }}>←IN</div>
      </div>
    </div>
  );
}
