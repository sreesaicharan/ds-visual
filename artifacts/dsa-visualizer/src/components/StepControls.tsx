import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react";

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
  onPrev: () => void;
  onNext: () => void;
  onPlayPause: () => void;
  onReset: () => void;
  onSpeedChange: (ms: number) => void;
}

export function StepControls({
  currentStep,
  totalSteps,
  isPlaying,
  speedMs,
  onPrev,
  onNext,
  onPlayPause,
  onReset,
  onSpeedChange,
}: Props) {
  const atStart = currentStep === 0;
  const atEnd = currentStep === totalSteps - 1;

  return (
    <div className="flex items-center gap-2">
      {/* Speed selector */}
      <div
        className="flex items-center rounded-lg p-0.5"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        {SPEEDS.map((s) => (
          <button
            key={s.ms}
            onClick={() => onSpeedChange(s.ms)}
            className="px-2 py-1.5 sm:py-1 rounded-md text-xs font-mono transition-all"
            style={{
              background: speedMs === s.ms ? "rgba(20,184,166,0.2)" : "transparent",
              color: speedMs === s.ms ? "#5eead4" : "rgba(255,255,255,0.25)",
              fontWeight: speedMs === s.ms ? 600 : 400,
              minWidth: 36,
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Step controls */}
      <div
        className="flex items-center gap-0.5 rounded-lg p-0.5"
        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}
      >
        <button
          onClick={onReset}
          disabled={atStart}
          title="Reset (R)"
          className="p-2 sm:p-1.5 rounded-md transition-all disabled:opacity-20"
          style={{ color: "rgba(255,255,255,0.4)" }}
        >
          <RotateCcw size={13} />
        </button>

        <button
          onClick={onPrev}
          disabled={atStart}
          title="Prev (←)"
          className="p-2 sm:p-1.5 rounded-md transition-all disabled:opacity-20"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          <ChevronLeft size={18} />
        </button>

        <button
          onClick={onPlayPause}
          disabled={atEnd && !isPlaying}
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          className="flex items-center gap-1.5 px-4 py-2 sm:px-3 sm:py-1.5 rounded-md text-xs font-semibold transition-all disabled:opacity-20"
          style={{
            background: isPlaying ? "rgba(255,255,255,0.07)" : "#14b8a6",
            color: "#fff",
            boxShadow: isPlaying ? "none" : "0 0 14px rgba(20,184,166,0.4)",
          }}
        >
          {isPlaying ? <Pause size={13} fill="#fff" /> : <Play size={13} fill="#fff" />}
          <span>{isPlaying ? "Pause" : "Play"}</span>
        </button>

        <button
          onClick={onNext}
          disabled={atEnd}
          title="Next (→)"
          className="p-2 sm:p-1.5 rounded-md transition-all disabled:opacity-20"
          style={{ color: "rgba(255,255,255,0.5)" }}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
