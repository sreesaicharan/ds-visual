import type { StriverQuestionRef } from "@/data/striverSheet";

/**
 * Dynamic example generation from the Striver A2Z sheet (all 402 questions).
 * The sheet only carries titles/metadata, so the problem text is built from
 * the title + topic/step context plus — when available — the method
 * signature of this site's curated Java solution for that question. That
 * signature gives the AI analyzer a concrete input/output anchor instead of
 * a bare title.
 */

/** First non-main public method declaration line in a Java solution, if any. */
export function extractJavaSignature(code: string): string | null {
  for (const rawLine of code.split("\n")) {
    const line = rawLine.trim();
    if (!line.startsWith("public")) continue;
    if (line.includes("main(")) continue;
    // public [static] <return type> <name>(<args>) — needs a parameter list.
    if (/^public\s+(?:static\s+)?[\w<>\[\]., ]+\s+\w+\s*\(/.test(line)) {
      return line.replace(/\{\s*$/, "").trim();
    }
  }
  return null;
}

/** Problem text (first line = sheet title) for analyzing a sheet question. */
export function buildSheetProblemText(
  q: Pick<StriverQuestionRef, "title" | "topicTitle" | "stepTitle">,
  javaCode?: string | null,
): string {
  const parts = [
    q.title,
    "",
    `${q.topicTitle} problem from Striver's A2Z DSA sheet (${q.stepTitle}). Solve it using the standard input/output format for this classic problem, and dry-run it on a representative example.`,
  ];
  const signature = javaCode ? extractJavaSignature(javaCode) : null;
  if (signature) {
    parts.push("", "Java signature (from this site's sheet solution):", signature);
  }
  return parts.join("\n");
}

/**
 * Deterministic daily pick: same answer for everyone on the same local
 * calendar day, advances by one question each day (wrapping over the sheet).
 */
export function dailySheetQuestion<T>(questions: readonly T[], date: Date = new Date()): T | undefined {
  if (questions.length === 0) return undefined;
  const start = new Date(date.getFullYear(), 0, 0);
  const dayOfYear = Math.floor((date.getTime() - start.getTime()) / 86_400_000);
  return questions[dayOfYear % questions.length];
}
