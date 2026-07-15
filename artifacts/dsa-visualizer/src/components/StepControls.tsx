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
      {/* Speed */}
      <div className="flex items-center border" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
        {SPEEDS.map((s) => (
          <button
            key={s.ms}
            onClick={() => onSpeedChange(s.ms)}
            className="px-2 py-1.5 sm:py-1 font-mono transition-all"
            style={{
              background: speedMs === s.ms ? "#fff" : "transparent",
              color: speedMs === s.ms ? "#000" : "rgba(255,255,255,0.3)",
              fontWeight: speedMs === s.ms ? 700 : 400,
              fontSize: 11,
              minWidth: 36,
            }}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Nav */}
      <div className="flex items-center border" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
        <button
          onClick={onReset}
          disabled={atStart}
          title="Reset (R)"
          className="p-2 sm:p-1.5 transition-all disabled:opacity-20"
          style={{ color: "rgba(255,255,255,0.35)" }}
        >
          <RotateCcw size={13} />
        </button>

        <div style={{ width: 1, height: 20, background: "rgba(255,255,255,0.08)" }} />

        <button
          onClick={onPrev}
          disabled={atStart}
          title="Prev (←)"
          className="p-2 sm:p-1.5 transition-all disabled:opacity-20"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          <ChevronLeft size={18} />
        </button>

        <button
          onClick={onPlayPause}
          disabled={atEnd && !isPlaying}
          title={isPlaying ? "Pause (Space)" : "Play (Space)"}
          className="flex items-center gap-1.5 px-3 py-2 sm:px-2.5 sm:py-1.5 font-mono transition-all disabled:opacity-20"
          style={{
            background: isPlaying ? "rgba(255,255,255,0.08)" : "#fff",
            color: isPlaying ? "rgba(255,255,255,0.7)" : "#000",
            fontWeight: 700,
            fontSize: 12,
          }}
        >
          {isPlaying ? <Pause size={12} fill="currentColor" /> : <Play size={12} fill="currentColor" />}
          <span>{isPlaying ? "PAUSE" : "PLAY"}</span>
        </button>

        <button
          onClick={onNext}
          disabled={atEnd}
          title="Next (→)"
          className="p-2 sm:p-1.5 transition-all disabled:opacity-20"
          style={{ color: "rgba(255,255,255,0.45)" }}
        >
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  );
}
