const API_BASE_URL = import.meta.env.VITE_API_URL || "";
export async function extractProblemFromUrl(
  url: string,
): Promise<{ title: string; fullText: string }> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/extract-problem`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch {
    throw new Error("Network error — could not reach server.");
  }
  const body = (await response.json()) as { title?: string; fullText?: string; error?: string };
  if (!response.ok) throw new Error(body.error ?? `Server error ${response.status}`);
  return { title: body.title ?? "", fullText: body.fullText ?? "" };
}
