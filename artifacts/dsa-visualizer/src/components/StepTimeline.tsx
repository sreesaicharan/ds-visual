import { motion } from "framer-motion";

interface Props {
  currentStep: number;
  totalSteps: number;
  bookmarks: Set<number>;
  steps: Array<{ description: string }>;
  onJump: (i: number) => void;
}

export function StepTimeline({ currentStep, totalSteps, bookmarks, steps, onJump }: Props) {
  const pct = totalSteps > 1 ? (currentStep / (totalSteps - 1)) * 100 : 0;

  return (
    <div
      className="flex-shrink-0 px-4 py-3 flex flex-col gap-2"
      style={{ borderTop: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.01)" }}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.25)" }}>
          step{" "}
          <span className="font-bold" style={{ color: "#fff" }}>
            {String(currentStep + 1).padStart(2, "0")}
          </span>
          {" "}/{" "}
          <span style={{ color: "rgba(255,255,255,0.4)" }}>{String(totalSteps).padStart(2, "0")}</span>
        </span>
        <span className="font-mono" style={{ color: "rgba(255,255,255,0.18)", fontSize: 10 }}>
          {Math.round(pct)}%
        </span>
      </div>

      {/* Scrubbable bar */}
      <div className="relative" style={{ height: 28 }}>
        <div
          className="absolute inset-0 flex items-center cursor-pointer"
          style={{ paddingTop: 6, paddingBottom: 6 }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            onJump(Math.round(ratio * (totalSteps - 1)));
          }}
        >
          <div className="w-full relative" style={{ height: 2, background: "rgba(255,255,255,0.08)" }}>
            <motion.div
              className="absolute left-0 top-0 bottom-0"
              style={{ background: "#fff" }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.12 }}
            />
          </div>
        </div>

        {/* Tick dots */}
        <div className="absolute inset-x-0 flex items-center" style={{ height: 28 }}>
          {Array.from({ length: totalSteps }).map((_, i) => {
            const left = totalSteps > 1 ? (i / (totalSteps - 1)) * 100 : 0;
            const isActive = i === currentStep;
            const isPast = i < currentStep;
            const isBookmarked = bookmarks.has(i);

            return (
              <div
                key={i}
                className="absolute group"
                style={{ left: `${left}%`, transform: "translateX(-50%)" }}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); onJump(i); }}
                  style={{ width: 20, height: 28, display: "flex", alignItems: "center", justifyContent: "center" }}
                  title={steps[i]?.description ?? `Step ${i + 1}`}
                >
                  <motion.div
                    animate={{
                      width: isActive ? 8 : isPast ? 5 : 4,
                      height: isActive ? 8 : isPast ? 5 : 4,
                      background: isActive ? "#fff" : isPast ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.15)",
                    }}
                    transition={{ duration: 0.1 }}
                    style={{ borderRadius: 0 }}
                  />
                  {isBookmarked && (
                    <span className="absolute -top-0.5 font-mono font-bold" style={{ color: "#fff", fontSize: 7 }}>★</span>
                  )}
                </button>

                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  <div
                    className="px-2 py-1 font-mono text-xs max-w-48 truncate"
                    style={{
                      background: "#000",
                      border: "1px solid rgba(255,255,255,0.2)",
                      color: "rgba(255,255,255,0.7)",
                    }}
                  >
                    <span className="font-bold" style={{ color: "#fff" }}>
                      [{String(i + 1).padStart(2, "0")}]
                    </span>{" "}
                    {steps[i]?.description?.slice(0, 38) ?? ""}
                    {(steps[i]?.description?.length ?? 0) > 38 ? "…" : ""}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
