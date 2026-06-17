import { ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react";

interface Props {
  currentStep: number;
  totalSteps: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onPlayPause: () => void;
  onReset: () => void;
}

export function StepControls({
  currentStep,
  totalSteps,
  isPlaying,
  onPrev,
  onNext,
  onPlayPause,
  onReset,
}: Props) {
  const atStart = currentStep === 0;
  const atEnd = currentStep === totalSteps - 1;

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1 bg-slate-800/80 border border-slate-700/60 rounded-lg p-1">
        <button
          onClick={onReset}
          disabled={atStart}
          className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Reset"
        >
          <RotateCcw size={15} />
        </button>

        <div className="w-px h-5 bg-slate-700" />

        <button
          onClick={onPrev}
          disabled={atStart}
          className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Previous step"
        >
          <ChevronLeft size={18} />
        </button>

        <button
          onClick={onPlayPause}
          disabled={atEnd && !isPlaying}
          className="px-3 py-1.5 rounded flex items-center gap-1.5 text-sm font-medium transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
          style={{
            backgroundColor: isPlaying ? "#334155" : "#6366f1",
            color: "#fff",
          }}
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause size={14} /> : <Play size={14} />}
          <span className="text-xs">{isPlaying ? "Pause" : "Play"}</span>
        </button>

        <button
          onClick={onNext}
          disabled={atEnd}
          className="p-1.5 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-700/60 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          title="Next step"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="flex items-center gap-2">
        <span className="text-xs font-mono text-slate-400">
          Step{" "}
          <span className="text-slate-200 font-bold">{currentStep + 1}</span>
          <span className="text-slate-600"> / </span>
          <span className="text-slate-400">{totalSteps}</span>
        </span>

        <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden border border-slate-700/40">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${((currentStep + 1) / totalSteps) * 100}%`,
              backgroundColor: "#6366f1",
            }}
          />
        </div>
      </div>
    </div>
  );
}
