/**
 * Big-O helpers (Phase 8). Pure string functions — never throw.
 *
 * Severity classes map to design tokens:
 *   ok → --ok, acid → --acid, signal → --signal, bad → --bad, dim → --dim
 *   O(1)/O(log n) = ok · O(n) = acid · O(n log n) = signal · O(n²)+ = bad
 */

export type BigOSeverity = "ok" | "acid" | "signal" | "bad" | "dim";
export type BigOCurve = "n" | "nlogn" | "nsq" | "twon";

export const SEVERITY_COLORS: Record<BigOSeverity, string> = {
  ok: "var(--ok)",
  acid: "var(--acid)",
  signal: "var(--signal)",
  bad: "var(--bad)",
  dim: "var(--dim)",
};

function normalize(input: unknown): string {
  if (typeof input !== "string") return "";
  return input
    .toLowerCase()
    .replace(/\s+/g, "")
    .replace(/²/g, "^2")
    .replace(/³/g, "^3")
    .replace(/⁴/g, "^4")
    .replace(/ⁿ/g, "^n")
    .replace(/·/g, "*");
}

function exponentOf(s: string): number | null {
  const match = /n(?:\^|\*\*)(\d)/.exec(s);
  return match ? Number(match[1]) : null;
}

export function parseBigO(input: unknown): BigOSeverity {
  try {
    const s = normalize(input);
    if (!s) return "dim";
    if (s.includes("2^n") || s.includes("2**n") || s.includes("exponential")) return "bad";
    const exp = exponentOf(s);
    if (exp !== null && exp >= 2) return "bad";
    if (s.includes("nlogn") || s.includes("n*log")) return "signal";
    if (s.includes("logn") || s.includes("log2")) return "ok";
    if (s.includes("o(1)") || s === "1" || s.includes("constant")) return "ok";
    if (s.includes("o(n)") || s.includes("n")) return "acid";
    return "dim";
  } catch {
    return "dim";
  }
}

/** Which of the chart's fixed growth curves (n, n log n, n², 2ⁿ) a Big-O string denotes. */
export function bigOCurve(input: unknown): BigOCurve | null {
  try {
    const s = normalize(input);
    if (!s) return null;
    if (s.includes("2^n") || s.includes("2**n") || s.includes("exponential")) return "twon";
    const exp = exponentOf(s);
    if (exp !== null && exp >= 2) return "nsq";
    if (s.includes("nlogn") || s.includes("n*log")) return "nlogn";
    if (s.includes("o(n)") || s === "o(n)" || /(^|[^a-z])n([^a-z]|$)/.test(s)) return "n";
    return null;
  } catch {
    return null;
  }
}
