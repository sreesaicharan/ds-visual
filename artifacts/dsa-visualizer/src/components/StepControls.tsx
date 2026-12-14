import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Play, Pause, SkipBack, SkipForward, Star } from "lucide-react";
import { tint } from "../lib/motion";

const SPEEDS = [
  { label: "0.5×", ms: 2800 },
  { label: "1×", ms: 1500 },
  { label: "2×", ms: 650 },
];

interface Props {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  speedMs: number;
  bookmarks: Set<number>;
  steps: Array<{ description: string }>;
  onPrev: () => void;
  onNext: () => void;
  onPlayPause: () => void;
  onReset: () => void;
  onSpeedChange: (ms: number) => void;
  onJump: (i: number) => void;
  onToggleBookmark: (i: number) => void;
  /** Split-sync percent mode: slider reflects progress 0–100 instead of a step fraction. */
  progressPercent?: number;
  /** Split scrub: receives the raw 0–1 ratio (takes precedence over onJump for track clicks). */
  onScrubRatio?: (ratio: number) => void;
  /** Hide bookmark tick markers + toggle (split sync mode). */
  hideBookmarks?: boolean;
}

/**
 * Pinned bottom bar: transport · scrubbable slider with bookmark markers ·
 * step counter · speed selector · bookmark toggle.
 */
export function StepControls({
  currentStep,
  totalSteps,
  isPlaying,
  speedMs,
  bookmarks,
  steps,
  onPrev,
  onNext,
  onPlayPause,
  onReset,
  onSpeedChange,
  onJump,
  onToggleBookmark,
  progressPercent,
  onScrubRatio,
  hideBookmarks,
}: Props) {
  const percentMode = progressPercent !== undefined;
  const pct = percentMode
    ? Math.min(100, Math.max(0, progressPercent))
    : totalSteps > 1
      ? (currentStep / (totalSteps - 1)) * 100
      : 0;
  const atStart = percentMode ? pct <= 0 : currentStep === 0;
  const atEnd = percentMode ? pct >= 100 : currentStep === totalSteps - 1;
  const bookmarked = bookmarks.has(currentStep);
  const goFirst = () => {
    if (percentMode) onScrubRatio?.(0);
    else onJump(0);
  };
  const goLast = () => {
    if (percentMode) onScrubRatio?.(1);
    else onJump(totalSteps - 1);
  };

  return (
    <footer
      className="flex-shrink-0 border-t border-line px-2.5 sm:px-4 py-2 flex items-center gap-2 sm:gap-3 flex-wrap"
      style={{ background: "var(--surface)" }}
    >
      {/* ── Transport: first · prev · play · next · last ── */}
      <div className="flex items-center border border-line rounded-lg overflow-hidden flex-shrink-0">
        <button
          onClick={() => {
            onReset();
            goFirst();
          }}
          disabled={atStart}
          title="First step (R)"
          aria-label="Jump to first step"
          className="px-2.5 py-2 transition-colors hover:bg-elevated disabled:opacity-25"
          style={{ color: "var(--dim)" }}
        >
          <SkipBack size={15} />
        </button>

        <button
          onClick={onPrev}
          disabled={atStart}
          title="Prev (←)"
          aria-label="Previous step"
          className="px-2.5 py-2 transition-colors hover:bg-elevated disabled:opacity-25"
          style={{ color: "var(--fg)" }}
        >
          <ChevronLeft size={17} />
        </button>

        <button
          onClick={onPlayPause}
          disabled={atEnd && !isPlaying}
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          aria-label={isPlaying ? "Pause" : "Play"}
          className="flex items-center gap-1.5 px-4 py-2 font-mono text-xs font-bold transition-all bg-acid text-ink disabled:opacity-30 hover:brightness-110"
        >
          {isPlaying ? <Pause size={13} fill="currentColor" /> : <Play size={13} fill="currentColor" />}
          <span className="hidden sm:inline">{isPlaying ? "PAUSE" : "PLAY"}</span>
        </button>

        <button
          onClick={onNext}
          disabled={atEnd}
          title="Next (→)"
          aria-label="Next step"
          className="px-2.5 py-2 transition-colors hover:bg-elevated disabled:opacity-25"
          style={{ color: "var(--fg)" }}
        >
          <ChevronRight size={17} />
        </button>

        <button
          onClick={goLast}
          disabled={atEnd}
          title="Last step (End)"
          aria-label="Jump to last step"
          className="px-2.5 py-2 transition-colors hover:bg-elevated disabled:opacity-25"
          style={{ color: "var(--dim)" }}
        >
          <SkipForward size={15} />
        </button>
      </div>

      {/* ── Scrub slider with bookmark markers ────────── */}
      <div
        className="relative order-last sm:order-none w-full sm:w-auto sm:flex-1 basis-full sm:basis-auto min-w-0 rounded"
        style={{ height: 26 }}
        tabIndex={0}
        role="slider"
        aria-label="Step scrubber"
        aria-valuemin={percentMode ? 0 : 1}
        aria-valuemax={percentMode ? 100 : totalSteps}
        aria-valuenow={percentMode ? Math.round(pct) : currentStep + 1}
        aria-valuetext={percentMode ? `${Math.round(pct)}%` : `Step ${currentStep + 1} of ${totalSteps}`}
      >
        <div
          className="absolute inset-0 flex items-center cursor-pointer"
          style={{ paddingTop: 5, paddingBottom: 5 }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            if (onScrubRatio) onScrubRatio(ratio);
            else onJump(Math.round(ratio * (totalSteps - 1)));
          }}
        >
          <div className="w-full relative" style={{ height: 4, background: "var(--line-strong)", borderRadius: 2 }}>
            <motion.div
              className="absolute left-0 top-0 bottom-0"
              style={{ background: "var(--acid)", borderRadius: 2 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.12 }}
            />
          </div>
        </div>

        {/* Tick dots + bookmark stars + hover tooltips */}
        <div className="absolute inset-x-0 flex items-center pointer-events-none" style={{ height: 26, display: hideBookmarks || progressPercent !== undefined ? "none" : undefined }}>
          {Array.from({ length: totalSteps }).map((_, i) => {
            const left = totalSteps > 1 ? (i / (totalSteps - 1)) * 100 : 0;
            const isActive = i === currentStep;
            const isPast = i < currentStep;
            const isBookmarked = bookmarks.has(i);

            return (
              <div
                key={i}
                className="absolute group pointer-events-auto"
                style={{ left: `${left}%`, transform: "translateX(-50%)" }}
              >
                <button
                  onClick={(e) => { e.stopPropagation(); onJump(i); }}
                  tabIndex={-1}
                  style={{ width: 20, height: 26, display: "flex", alignItems: "center", justifyContent: "center" }}
                  title={steps[i]?.description ?? `Step ${i + 1}`}
                >
                  <motion.div
                    animate={{
                      width: isActive ? 8 : isBookmarked ? 6 : isPast ? 5 : 4,
                      height: isActive ? 8 : isBookmarked ? 6 : isPast ? 5 : 4,
                      backgroundColor: isActive ? tint("--acid", 1) : isBookmarked ? tint("--mark", 1) : isPast ? tint("--dim", 1) : tint("--fg", 0.16),
                    }}
                    transition={{ duration: 0.15 }}
                    style={{ borderRadius: 99 }}
                  />
                  {isBookmarked && (
                    <span
                      className="absolute -top-1 font-mono font-bold leading-none"
                      style={{ color: "var(--mark)", fontSize: 10 }}
                    >
                      ★
                    </span>
                  )}
                </button>

                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  <div
                    className="px-2 py-1 font-mono text-xs max-w-48 truncate rounded-lg border"
                    style={{
                      background: "var(--elevated)",
                      borderColor: "var(--line-strong)",
                      color: "var(--fg)",
                    }}
                  >
                    <span className="font-bold" style={{ color: "var(--acid)" }}>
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

        {/* Playhead thumb */}
        <motion.div
          className="absolute top-1/2 pointer-events-none"
          style={{
            width: 14,
            height: 14,
            borderRadius: 99,
            background: "var(--acid)",
            boxShadow: "0 0 0 3px var(--ink)",
            transform: "translate(-50%, -50%)",
            zIndex: 10,
          }}
          animate={{ left: `${pct}%` }}
          transition={{ duration: 0.12 }}
        />
      </div>

      {/* ── Step counter ──────────────────────────────── */}
      {percentMode ? (
        <span className="font-mono text-xs flex-shrink-0 tabular-nums" style={{ color: "var(--dim)" }}>
          <span className="font-bold" style={{ color: "var(--fg)" }}>{Math.round(pct)}</span>%
        </span>
      ) : (
        <span className="font-mono text-xs flex-shrink-0 tabular-nums" style={{ color: "var(--dim)" }}>
          <span className="font-bold" style={{ color: "var(--fg)" }}>{currentStep + 1}</span>
          /{totalSteps}
        </span>
      )}

      {/* ── Speed ─────────────────────────────────────── */}
      <div className="flex items-center border border-line rounded-lg overflow-hidden flex-shrink-0">
        {SPEEDS.map((s) => (
          <button
            key={s.ms}
            onClick={() => onSpeedChange(s.ms)}
            className="px-2 py-1.5 sm:py-1 font-mono text-[11px] transition-colors border-r border-line last:border-r-0"
            style={{
              background: speedMs === s.ms ? "var(--elevated)" : "transparent",
              color: speedMs === s.ms ? "var(--fg)" : "var(--dim)",
              fontWeight: speedMs === s.ms ? 700 : 400,
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* ── Bookmark ──────────────────────────────────── */}
      {!hideBookmarks && (
        <button
          onClick={() => onToggleBookmark(currentStep)}
          title="Bookmark step (B)"
          aria-label="Bookmark step"
          className={`p-2 rounded-lg border transition-colors flex-shrink-0 ${
            bookmarked ? "bg-mark/10 border-mark text-mark" : "border-line text-dim hover:text-fg"
          }`}
        >
          <Star size={14} fill={bookmarked ? "currentColor" : "none"} />
        </button>
      )}
    </footer>
  );
}
