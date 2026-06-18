import { motion } from "framer-motion";

interface Props {
  currentStep: number;
  totalSteps: number;
  bookmarks: Set<number>;
  steps: Array<{ description: string }>;
  onJump: (i: number) => void;
}

export function StepTimeline({ currentStep, totalSteps, bookmarks, steps, onJump }: Props) {
  return (
    <div
      className="flex-shrink-0 px-4 py-3 flex items-center gap-4"
      style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.2)" }}
    >
      {/* Segments */}
      <div className="flex-1 flex items-center gap-0.5" style={{ height: 20 }}>
        {Array.from({ length: totalSteps }).map((_, i) => {
          const isActive = i === currentStep;
          const isPast = i < currentStep;
          const isBookmarked = bookmarks.has(i);

          return (
            <div
              key={i}
              className="relative group flex-1"
              style={{ height: 20, display: "flex", alignItems: "center" }}
            >
              <motion.button
                onClick={() => onJump(i)}
                className="timeline-seg w-full rounded-full"
                style={{
                  height: isActive ? 8 : isPast ? 4 : 3,
                  background: isActive
                    ? "#6366f1"
                    : isPast
                    ? "rgba(99,102,241,0.45)"
                    : "rgba(255,255,255,0.08)",
                  boxShadow: isActive ? "0 0 10px rgba(99,102,241,0.6)" : "none",
                }}
                animate={{ height: isActive ? 8 : isPast ? 4 : 3 }}
                transition={{ duration: 0.15 }}
                title={steps[i]?.description ?? `Step ${i + 1}`}
              />
              {isBookmarked && (
                <span
                  className="absolute -top-2 left-1/2 -translate-x-1/2 text-xs"
                  style={{ color: "#fbbf24", fontSize: 8 }}
                >
                  ★
                </span>
              )}
              {/* Tooltip */}
              <div
                className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none
                           opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap"
              >
                <div
                  className="rounded-lg px-2 py-1 text-xs max-w-48 truncate"
                  style={{
                    background: "#0d1124",
                    border: "1px solid rgba(255,255,255,0.1)",
                    color: "rgba(255,255,255,0.7)",
                    fontSize: 11,
                  }}
                >
                  <span style={{ color: "rgba(99,102,241,0.8)", fontVariantNumeric: "tabular-nums" }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {" "}
                  {steps[i]?.description?.slice(0, 40) ?? ""}
                  {(steps[i]?.description?.length ?? 0) > 40 ? "…" : ""}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Step counter */}
      <div className="flex-shrink-0 text-right">
        <span
          className="font-mono text-sm font-bold tabular-nums"
          style={{ color: "#6366f1" }}
        >
          {String(currentStep + 1).padStart(2, "0")}
        </span>
        <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.2)" }}>
          /{String(totalSteps).padStart(2, "0")}
        </span>
      </div>
    </div>
  );
}
