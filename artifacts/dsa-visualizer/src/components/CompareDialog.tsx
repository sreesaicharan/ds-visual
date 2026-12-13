import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { AnalysisResult } from "../lib/ai/types";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  brute?: AnalysisResult;
  optimal?: AnalysisResult;
}

/** Brute vs Optimal comparison table (Phase 8B). */
export function CompareDialog({ open, onOpenChange, brute, optimal }: Props) {
  const tradeoff = optimal?.comparison?.tradeoff ?? brute?.comparison?.tradeoff;

  const rows: Array<{ label: string; brute: string; optimal: string }> = [
    { label: "Time", brute: brute?.complexity?.time ?? "—", optimal: optimal?.complexity?.time ?? "—" },
    { label: "Space", brute: brute?.complexity?.space ?? "—", optimal: optimal?.complexity?.space ?? "—" },
    {
      label: "Steps",
      brute: brute ? String(brute.dryRun.length) : "—",
      optimal: optimal ? String(optimal.dryRun.length) : "—",
    },
    {
      label: "Key idea",
      brute: brute?.comparison?.keyIdea ?? brute?.pattern ?? "—",
      optimal: optimal?.comparison?.keyIdea ?? optimal?.pattern ?? "—",
    },
  ];

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70]" style={{ background: "rgba(0,0,0,0.65)" }} />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-[80] w-[92vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl border border-line-strong p-5 shadow-2xl"
          style={{ background: "var(--surface)" }}
          aria-describedby="compare-desc"
        >
          <div className="flex items-start justify-between gap-3">
            <Dialog.Title className="font-mono text-sm font-bold" style={{ color: "var(--fg)" }}>
              Brute force <span style={{ color: "var(--dim)" }}>vs</span>{" "}
              <span style={{ color: "var(--acid)" }}>Optimal</span>
            </Dialog.Title>
            <Dialog.Close asChild>
              <button
                aria-label="Close compare dialog"
                className="p-1 rounded-md transition-colors hover:text-fg focus-visible:outline-2 focus-visible:outline-acid"
                style={{ color: "var(--dim)" }}
              >
                <X size={15} />
              </button>
            </Dialog.Close>
          </div>
          <Dialog.Description id="compare-desc" className="sr-only">
            Side-by-side comparison of the brute force and optimal approaches for this problem.
          </Dialog.Description>

          <table className="w-full mt-4 font-mono text-xs border-collapse">
            <thead>
              <tr>
                <th className="text-left font-normal pb-2 pr-2" style={{ color: "var(--dim)" }}></th>
                <th className="text-left font-bold pb-2 pr-2" style={{ color: "var(--brute)" }}>
                  Brute force
                </th>
                <th className="text-left font-bold pb-2" style={{ color: "var(--acid)" }}>
                  Optimal
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label} className="border-t border-line align-top">
                  <td className="py-2 pr-2" style={{ color: "var(--dim)" }}>
                    {row.label}
                  </td>
                  <td className="py-2 pr-2 leading-snug" style={{ color: "var(--brute)" }}>
                    {row.brute}
                  </td>
                  <td className="py-2 leading-snug" style={{ color: "var(--acid)" }}>
                    {row.optimal}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <p className="mt-4 pt-3 border-t border-line text-sm leading-relaxed" style={{ color: "var(--fg)" }}>
            {tradeoff ?? "Generate both approaches to see the tradeoff."}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
