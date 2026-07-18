import type { Variable } from "@/lib/ai/types";
const API_BASE_URL = import.meta.env.VITE_API_URL || "";

export async function chatAboutStep(
  question: string,
  stepDescription: string,
  codeSnippet: string,
  variables: Variable[],
  pattern: string,
): Promise<string> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/step-chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, stepDescription, codeSnippet, variables, pattern }),
    });
  } catch {
    throw new Error("Network error — could not reach server.");
  }
  const body = (await response.json()) as { answer?: string; error?: string };
  if (!response.ok) throw new Error(body.error ?? `Server error ${response.status}`);
  return body.answer ?? "";
}
