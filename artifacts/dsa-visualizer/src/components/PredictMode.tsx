"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type DryRunStep, type Variable } from "@/lib/ai/types";
import { useThemeColors } from "@/hooks/useThemeColors";

/**
 * Predict mode: multiple-choice questions derived purely from existing
 * per-step variable snapshots (no AI calls, no schema changes).
 *
 * At an eligible step (a variable's value changes on the next step), the
 * caption is replaced with "What will `<var>` be after this step?" and four
 * shuffled option chips. Correct → chip flashes --ok; wrong → flashes --bad
 * and the correct chip is highlighted; then the step plays. At most every 2nd
 * eligible step, never at step 1.
 */
export interface PredictModeProps {
  /** Current step (the step being asked about). */
  step: DryRunStep | undefined;
  /** Next step (used to read the "after" value). */
  nextStep: DryRunStep | undefined;
  /** Whether predict mode is active. */
  active: boolean;
  /** Fired when the user answers or skips; parent advances the step. */
  onAnswer: (correct: boolean) => void;
  /** Fired whenever the running score changes. */
  onScore: (correct: number, total: number) => void;
}

/** Local distractor values, derived without AI. */
function buildOptions(
  correct: string | number | boolean | null,
  currentVars: Variable[],
  nextVars: Variable[],
): string[] {
  const correctStr = String(correct ?? "");
  const set = new Set<string>([correctStr]);

  // Distractor 1: the current (old) value of the same variable.
  const cur = currentVars.find((v) => v.name === String(correct));
  // find by matching name is done below via the caller; here we just add
  // current-step variable values and neighbors.

  // Numeric neighbors: correct ± 1 (if numeric).
  const n = Number(correct);
  if (Number.isFinite(n)) {
    set.add(String(n + 1));
    set.add(String(n - 1));
  }

  // Other variables' values from the current step.
  for (const v of currentVars) {
    set.add(String(v.value ?? ""));
  }
  for (const v of nextVars) {
    set.add(String(v.value ?? ""));
  }
  set.delete(correctStr);
  set.delete("");

  const distractors = Array.from(set).slice(0, 3);
  const options = [correctStr, ...distractors];
  // Fisher-Yates shuffle.
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

export function PredictMode({
  step,
  nextStep,
  active,
  onAnswer,
  onScore,
}: PredictModeProps) {
  const colors = useThemeColors();
  const [question, setQuestion] = useState<{
    name: string;
    correct: string;
    options: string[];
  } | null>(null);
  const [answered, setAnswered] = useState<"correct" | "wrong" | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [skipPressed, setSkipPressed] = useState(false);
  const lastAskedRef = useRef<number | null>(null);

  // Build a question when predict mode becomes active at an eligible step.
  useEffect(() => {
    if (!active || !step || !nextStep) {
      setQuestion(null);
      setAnswered(null);
      setSelected(null);
      setSkipPressed(false);
      return;
    }
    // Never at step 1 (index 0) and at most every 2nd eligible step.
    const stepIdx = step.stepNumber - 1;
    if (stepIdx <= 0) {
      setQuestion(null);
      return;
    }
    if (
      lastAskedRef.current !== null &&
      stepIdx - lastAskedRef.current < 2
    ) {
      setQuestion(null);
      return;
    }

    const curVars = step.state.variables ?? [];
    const nextVars = nextStep.state.variables ?? [];
    // Find a variable whose value changes on the next step.
    const changed = curVars.find((cv) => {
      const nv = nextVars.find((v) => v.name === cv.name);
      return !nv || String(nv.value) !== String(cv.value);
    });
    if (!changed) {
      setQuestion(null);
      return;
    }
    const correct = changed.value ?? "";
    const options = buildOptions(correct, curVars, nextVars);
    setQuestion({ name: changed.name, correct: String(correct), options });
    lastAskedRef.current = stepIdx;
  }, [active, step, nextStep]);

  const handlePick = useCallback(
    (option: string) => {
      if (answered || !question) return;
      setSelected(option);
      const correct = option === question.correct;
      setAnswered(correct ? "correct" : "wrong");
      setScore((prev) => {
        const next = { correct: prev.correct + (correct ? 1 : 0), total: prev.total + 1 };
        onScore(next.correct, next.total);
        return next;
      });
      onAnswer(correct);
    },
    [answered, question, onAnswer, onScore],
  );

  const handleSkip = useCallback(() => {
    if (answered || !question) return;
    setSkipPressed(true);
    setAnswered("wrong"); // treat skip as not-correct for flow; still advance
    setScore((prev) => {
      const next = { correct: prev.correct, total: prev.total + 1 };
      onScore(next.correct, next.total);
      return next;
    });
    onAnswer(false);
  }, [answered, question, onAnswer, onScore]);

  const flash = answered ? (answered === "correct" ? colors.ok : colors.bad) : null;

  // Keyboard 1–4 to pick an option (only while unanswered).
  useEffect(() => {
    if (!active || !question || answered) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const idx = ["1", "2", "3", "4"].indexOf(e.key);
      if (idx >= 0 && question.options[idx]) {
        e.preventDefault();
        handlePick(question.options[idx]);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, question, answered, handlePick]);

  if (!active || !question) return null;

  return (
    <div
      className="panel p-3 sm:p-4 flex-shrink-0"
      role="alert"
      aria-live="polite"
      style={{ borderColor: flash ?? "var(--line)" }}
    >
      <div className="flex items-start gap-3">
        <span
          className="flex-shrink-0 font-mono text-xs border border-line px-2 py-0.5 mt-0.5 rounded"
          style={{ color: "var(--dim)" }}
        >
          {String(step?.stepNumber ?? 0).padStart(2, "0")}
        </span>
        <div className="flex-1 min-w-0">
          <p className="font-mono text-sm leading-relaxed mb-2" style={{ color: "var(--fg)" }}>
            What will <span style={{ fontWeight: 700, color: "var(--acid)" }}>{question.name}</span> be after this step?
          </p>
          <div className="flex flex-wrap gap-2">
            {question.options.map((opt) => {
              const isSelected = selected === opt;
              const isCorrect = opt === question.correct;
              let bg = "transparent";
              let border = "var(--line)";
              let color = "var(--fg)";
              if (answered) {
                if (isCorrect) {
                  bg = "color-mix(in srgb, var(--ok) 25%, transparent)";
                  color = "var(--fg)";
                  border = "var(--ok)";
                } else if (isSelected) {
                  bg = "color-mix(in srgb, var(--bad) 25%, transparent)";
                  color = "var(--fg)";
                  border = "var(--bad)";
                }
              } else if (isSelected) {
                bg = "color-mix(in srgb, var(--acid) 12%, transparent)";
                border = "var(--acid)";
                color = "var(--acid)";
              }
              return (
                <button
                  key={opt}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  disabled={!!answered}
                  onClick={() => handlePick(opt)}
                  className="font-mono text-xs border px-3 py-1.5 rounded-lg transition-colors"
                  style={{
                    background: bg,
                    borderColor: border,
                    color,
                    fontWeight: isCorrect || isSelected ? 700 : 400,
                    boxShadow: flash && isCorrect
                      ? `0 0 12px ${colors.ok}`
                      : flash && isSelected
                        ? `0 0 12px ${colors.bad}`
                        : "none",
                  }}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {!answered && (
            <button
              type="button"
              onClick={handleSkip}
              className="mt-2 font-mono text-[10px] uppercase tracking-wider border border-line px-2 py-1 rounded transition-colors hover:bg-elevated"
              style={{ color: "var(--dim)", borderColor: "var(--line)" }}
            >
              Skip
            </button>
          )}
          {answered && !skipPressed && (
            <p className="mt-2 font-mono text-xs" style={{ color: flash ?? "var(--dim)", fontWeight: 700 }}>
              {answered === "correct"
                ? `Correct — ${question.name} is ${question.correct}`
                : `Not quite — ${question.name} is ${question.correct}`}
            </p>
          )}
        </div>
      </div>
      <div className="mt-3 font-mono text-[10px] uppercase tracking-wider" style={{ color: "var(--dim)" }}>
        {score.correct}/{score.total}
      </div>
    </div>
  );
}
