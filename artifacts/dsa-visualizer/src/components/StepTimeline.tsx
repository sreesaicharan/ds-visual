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
      style={{ borderTop: "1px solid rgba(255,255,255,0.05)", background: "rgba(0,0,0,0.2)" }}
    >
      {/* Step label + count */}
      <div className="flex items-center justify-between">
        <span className="font-mono text-xs" style={{ color: "rgba(255,255,255,0.3)" }}>
          Step{" "}
          <span className="font-bold tabular-nums" style={{ color: "#14b8a6" }}>
            {currentStep + 1}
          </span>{" "}
          of{" "}
          <span className="tabular-nums" style={{ color: "rgba(255,255,255,0.45)" }}>
            {totalSteps}
          </span>
        </span>
        <span
          className="font-mono text-xs"
          style={{ color: "rgba(255,255,255,0.2)" }}
        >
          {Math.round(pct)}% complete
        </span>
      </div>

      {/* Scrubbable progress bar */}
      <div className="relative" style={{ height: 28 }}>
        {/* Background track — wider hit area for touch scrubbing */}
        <div
          className="absolute inset-0 flex items-center cursor-pointer"
          style={{ paddingTop: 6, paddingBottom: 6 }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const target = Math.round(ratio * (totalSteps - 1));
            onJump(target);
          }}
        >
          {/* Track background */}
          <div
            className="w-full rounded-full relative overflow-hidden"
            style={{ height: 5, background: "rgba(255,255,255,0.07)" }}
          >
            {/* Fill */}
            <motion.div
              className="absolute left-0 top-0 bottom-0 rounded-full"
              style={{ background: "linear-gradient(90deg, #14b8a6, #06b6d4)" }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.15 }}
            />
          </div>
        </div>

        {/* Segment tick marks */}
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
                  className="flex flex-col items-center"
                  style={{ width: 20, height: 28, justifyContent: "center" }}
                  title={steps[i]?.description ?? `Step ${i + 1}`}
                >
                  <motion.div
                    className="rounded-full"
                    animate={{
                      width: isActive ? 10 : isPast ? 7 : 5,
                      height: isActive ? 10 : isPast ? 7 : 5,
                      background: isActive
                        ? "#14b8a6"
                        : isPast
                        ? "rgba(20,184,166,0.55)"
                        : "rgba(255,255,255,0.15)",
                      boxShadow: isActive ? "0 0 8px rgba(20,184,166,0.8)" : "none",
                    }}
                    transition={{ duration: 0.12 }}
                  />
                  {isBookmarked && (
                    <span
                      className="absolute -top-0.5 text-xs"
                      style={{ color: "#fbbf24", fontSize: 7, lineHeight: 1 }}
                    >
                      ★
                    </span>
                  )}
                </button>

                {/* Hover tooltip */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  <div
                    className="rounded-lg px-2 py-1 text-xs max-w-48 truncate"
                    style={{
                      background: "#0d1124",
                      border: "1px solid rgba(255,255,255,0.1)",
                      color: "rgba(255,255,255,0.7)",
                    }}
                  >
                    <span style={{ color: "rgba(20,184,166,0.8)", fontVariantNumeric: "tabular-nums" }}>
                      {String(i + 1).padStart(2, "0")}
                    </span>{" "}
                    {steps[i]?.description?.slice(0, 40) ?? ""}
                    {(steps[i]?.description?.length ?? 0) > 40 ? "…" : ""}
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
