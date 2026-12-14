import type { StriverStatus } from "../lib/striverProgress";

export type StatusChoice = StriverStatus | "todo";

const OPTIONS: Array<{ value: StatusChoice; label: string }> = [
  { value: "todo", label: "To do" },
  { value: "attempted", label: "Attempted" },
  { value: "done", label: "Done" },
];

/**
 * Segmented radio group for per-question status (To do / Attempted / Done),
 * mirroring the status radios on Striver's sheet tracker.
 */
export function StriverStatusRadio({
  questionId,
  value,
  onChange,
  size = "md",
}: {
  questionId: string;
  value: StatusChoice;
  onChange: (status: StatusChoice) => void;
  size?: "sm" | "md";
}) {
  const groupName = `striver-status-${questionId}`;
  return (
    <span
      className="inline-flex flex-shrink-0 overflow-hidden border rounded-full"
      style={{ borderColor: "var(--line-strong)", background: "var(--surface)" }}
      role="radiogroup"
      aria-label={`Status for ${questionId}`}
      onClick={(e) => e.stopPropagation()}
    >
      {OPTIONS.map((opt) => {
        const checked = value === opt.value;
        const checkedStyle =
          opt.value === "done"
            ? { background: "var(--ok)", color: "var(--ink)" }
            : opt.value === "attempted"
              ? { background: "var(--signal)", color: "var(--ink)" }
              : { background: "var(--elevated)", color: "var(--fg)" };
        return (
          <label
            key={opt.value}
            className={`relative cursor-pointer font-mono uppercase ${
              size === "sm" ? "px-2 py-1 text-[10px]" : "px-3 py-1.5 text-[10px]"
            }`}
            style={{
              ...(checked ? checkedStyle : { color: "var(--dim)" }),
              letterSpacing: "0.08em",
            }}
          >
            <input
              type="radio"
              name={groupName}
              value={opt.value}
              checked={checked}
              onChange={() => onChange(opt.value)}
              className="sr-only"
              aria-label={opt.label}
            />
            {opt.label}
          </label>
        );
      })}
    </span>
  );
}
