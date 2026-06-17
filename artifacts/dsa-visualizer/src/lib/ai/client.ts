import OpenAI from "openai";
import { z } from "zod";
import { SYSTEM_PROMPT, buildUserPrompt, buildRetryPrompt } from "./prompts";
import { AnalysisError, type AnalysisResult } from "./types";

const coercedBool = z.union([z.boolean(), z.number(), z.string()]).transform(
  (v) => v === true || v === 1 || v === "true" || v === "1",
);

const cellSchema = z.object({
  value: z.union([z.string(), z.number()]).transform(String),
  highlighted: coercedBool,
  color: z.string().optional(),
});

const pointerSchema = z.object({
  name: z.coerce.string(),
  index: z.coerce.number(),
  color: z.string().default("#6366f1"),
});

const arrayStateSchema = z.object({
  name: z.coerce.string(),
  cells: z.array(cellSchema),
  pointers: z.array(pointerSchema),
});

const hashMapEntrySchema = z.object({
  key: z.union([z.string(), z.number()]).transform(String),
  value: z.union([z.string(), z.number()]).transform(String),
  highlighted: coercedBool,
  color: z.string().optional(),
});

const hashMapStateSchema = z.object({
  name: z.coerce.string(),
  entries: z.array(hashMapEntrySchema),
});

const variableSchema = z.object({
  name: z.coerce.string(),
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]),
  changed: coercedBool,
});

const stepStateSchema = z.object({
  arrays: z.array(arrayStateSchema),
  hashmaps: z.array(hashMapStateSchema),
  variables: z.array(variableSchema),
});

const dryRunStepSchema = z.object({
  stepNumber: z.number(),
  description: z.string(),
  codeLineStart: z.number(),
  codeLineEnd: z.number(),
  state: stepStateSchema,
});

const complexitySchema = z.object({
  time: z.string(),
  space: z.string(),
  explanation: z.string(),
});

const analysisResultSchema = z.object({
  pattern: z.string(),
  patternExplanation: z.string(),
  intuition: z.string(),
  complexity: complexitySchema,
  keyInsights: z.array(z.string()),
  commonMistakes: z.array(z.string()),
  edgeCases: z.array(z.string()),
  memoryHook: z.string(),
  code: z.string(),
  dryRun: z.array(dryRunStepSchema),
});

function stripMarkdownFences(raw: string): string {
  return raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
}

async function callOpenAI(client: OpenAI, prompt: string): Promise<string> {
  const response = await client.chat.completions.create({
    model: "llama-3.3-70b-versatile",
    messages: [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
    temperature: 0.2,
  });
  return response.choices[0]?.message?.content ?? "";
}

export async function analyzeProblem(problemText: string): Promise<AnalysisResult> {
  const apiKey = import.meta.env.VITE_GROQ_API_KEY;
  if (!apiKey) {
    throw new AnalysisError("VITE_GROQ_API_KEY is not set. Please add your Groq API key.");
  }

  const client = new OpenAI({
    apiKey,
    baseURL: "https://api.groq.com/openai/v1",
    dangerouslyAllowBrowser: true,
  });

  let rawText: string;
  try {
    rawText = await callOpenAI(client, buildUserPrompt(problemText));
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new AnalysisError(`Groq API error: ${detail}`, err);
  }

  const stripped = stripMarkdownFences(rawText);

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripped);
  } catch {
    let retryText: string;
    try {
      retryText = await callOpenAI(client, buildRetryPrompt(problemText));
    } catch (err) {
      const detail = err instanceof Error ? err.message : String(err);
      throw new AnalysisError(`Groq API error on retry: ${detail}`, err);
    }

    const strippedRetry = stripMarkdownFences(retryText);
    try {
      parsed = JSON.parse(strippedRetry);
    } catch (err) {
      throw new AnalysisError(
        "Could not parse the AI response as JSON after two attempts. Please try again.",
        err,
      );
    }
  }

  const validation = analysisResultSchema.safeParse(parsed);
  if (!validation.success) {
    throw new AnalysisError(
      `AI response has an unexpected structure: ${validation.error.issues.map((i) => i.message).join(", ")}. Please try again.`,
      validation.error,
    );
  }

  return validation.data;
}
