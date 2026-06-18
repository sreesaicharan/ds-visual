import { motion, AnimatePresence } from "framer-motion";
import type { StackState, QueueState } from "@/lib/ai/types";

/* ────────────────── Stack ────────────────── */

interface StackProps {
  stackState: StackState;
}

export function StackVisualizer({ stackState }: StackProps) {
  const { name, items, lastAction } = stackState;
  const reversed = [...items].reverse();

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="text-xs font-semibold" style={{ color: "#38bdf8" }}>
          {name}
        </p>
        {lastAction && (
          <span
            className="text-xs px-1.5 py-0.5 rounded font-mono"
            style={{
              background: lastAction === "push" ? "rgba(56,189,248,0.12)" : "rgba(239,68,68,0.12)",
              color: lastAction === "push" ? "#38bdf8" : "#ef4444",
              fontSize: 10,
            }}
          >
            {lastAction}
          </span>
        )}
      </div>

      <div
        className="rounded-xl p-3 inline-flex flex-col items-center gap-0"
        style={{
          background: "rgba(56,189,248,0.05)",
          border: "1px solid rgba(56,189,248,0.15)",
          minWidth: 100,
        }}
      >
        {/* Top label */}
        <div className="text-xs mb-1" style={{ color: "rgba(56,189,248,0.5)", fontSize: 10 }}>
          TOP
        </div>

        {/* Open top indicator */}
        <div
          className="w-full h-0.5 mb-1"
          style={{ background: "rgba(56,189,248,0.3)", borderRadius: 2 }}
        />

        {reversed.length === 0 ? (
          <div className="px-6 py-2 text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
            (empty)
          </div>
        ) : (
          <AnimatePresence>
            {reversed.map((item, i) => {
              const isTop = i === 0;
              return (
                <motion.div
                  key={`${item.value}-${i}`}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center justify-center font-mono text-sm rounded-md w-full"
                  style={{
                    padding: "6px 16px",
                    marginBottom: 2,
                    background: item.color
                      ? item.color + "25"
                      : item.highlighted
                      ? "rgba(56,189,248,0.2)"
                      : "rgba(255,255,255,0.04)",
                    border: `1px solid ${
                      item.color ?? (item.highlighted ? "#38bdf8" : "rgba(255,255,255,0.1)")
                    }`,
                    color: isTop ? "#fff" : "rgba(255,255,255,0.65)",
                    fontWeight: isTop ? 700 : 400,
                    boxShadow: isTop ? "0 0 8px rgba(56,189,248,0.25)" : undefined,
                  }}
                >
                  {String(item.value)}
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}

        {/* Bottom wall */}
        <div
          className="w-full mt-1"
          style={{
            height: 4,
            background: "rgba(56,189,248,0.3)",
            borderRadius: 2,
          }}
        />
        <div className="text-xs mt-1" style={{ color: "rgba(56,189,248,0.35)", fontSize: 10 }}>
          BOTTOM
        </div>
      </div>
    </div>
  );
}

/* ────────────────── Queue ────────────────── */

interface QueueProps {
  queueState: QueueState;
}

export function QueueVisualizer({ queueState }: QueueProps) {
  const { name, items, lastAction } = queueState;

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="text-xs font-semibold" style={{ color: "#34d399" }}>
          {name}
        </p>
        {lastAction && (
          <span
            className="text-xs px-1.5 py-0.5 rounded font-mono"
            style={{
              background:
                lastAction === "enqueue" ? "rgba(52,211,153,0.12)" : "rgba(239,68,68,0.12)",
              color: lastAction === "enqueue" ? "#34d399" : "#ef4444",
              fontSize: 10,
            }}
          >
            {lastAction}
          </span>
        )}
      </div>

      <div
        className="rounded-xl p-3 inline-flex flex-row items-center gap-0"
        style={{
          background: "rgba(52,211,153,0.05)",
          border: "1px solid rgba(52,211,153,0.15)",
        }}
      >
        {/* Dequeue arrow */}
        <div className="flex flex-col items-center mr-2">
          <div className="text-xs" style={{ color: "rgba(239,68,68,0.6)", fontSize: 9 }}>
            out
          </div>
          <span style={{ color: "#ef4444", fontSize: 16, lineHeight: 1 }}>←</span>
        </div>

        {/* Left wall */}
        <div
          style={{
            width: 4,
            height: 40,
            background: "rgba(52,211,153,0.3)",
            borderRadius: 2,
            marginRight: 4,
          }}
        />

        {items.length === 0 ? (
          <div className="px-6 py-2 text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
            (empty)
          </div>
        ) : (
          <div className="flex flex-row gap-0.5">
            <AnimatePresence>
              {items.map((item, i) => {
                const isFront = i === 0;
                return (
                  <motion.div
                    key={`${item.value}-${i}`}
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="flex items-center justify-center font-mono text-sm rounded-md"
                    style={{
                      width: 44,
                      height: 40,
                      background: item.color
                        ? item.color + "25"
                        : item.highlighted
                        ? "rgba(52,211,153,0.2)"
                        : "rgba(255,255,255,0.04)",
                      border: `1px solid ${
                        item.color ?? (item.highlighted ? "#34d399" : "rgba(255,255,255,0.1)")
                      }`,
                      color: isFront ? "#fff" : "rgba(255,255,255,0.65)",
                      fontWeight: isFront ? 700 : 400,
                      boxShadow: isFront ? "0 0 8px rgba(52,211,153,0.25)" : undefined,
                    }}
                  >
                    {String(item.value)}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}

        {/* Right wall */}
        <div
          style={{
            width: 4,
            height: 40,
            background: "rgba(52,211,153,0.3)",
            borderRadius: 2,
            marginLeft: 4,
          }}
        />

        {/* Enqueue arrow */}
        <div className="flex flex-col items-center ml-2">
          <div className="text-xs" style={{ color: "rgba(52,211,153,0.6)", fontSize: 9 }}>
            in
          </div>
          <span style={{ color: "#34d399", fontSize: 16, lineHeight: 1 }}>←</span>
        </div>
      </div>
    </div>
  );
}
