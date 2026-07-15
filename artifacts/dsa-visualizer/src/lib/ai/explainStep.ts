export type ExplainMode = "simpler" | "technical";

export async function explainStep(
  stepDescription: string,
  pattern: string,
  mode: ExplainMode,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch("/api/explain-step", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ stepDescription, pattern, mode }),
    });
  } catch {
    throw new Error("Network error — could not reach the server.");
  }
  const body = (await response.json()) as { explanation?: string; error?: string };
  if (!response.ok) throw new Error(body.error ?? `Server error ${response.status}`);
  return body.explanation ?? "";
}
