import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";
import { SYSTEM_PROMPT, buildUserPrompt, buildRetryPrompt } from "./prompts";
import { AnalysisError, type AnalysisResult } from "./types";

const cellSchema = z.object({
  value: z.union([z.string(), z.number()]),
  highlighted: z.boolean(),
  color: z.string().optional(),
});

const pointerSchema = z.object({
  name: z.string(),
  index: z.number(),
  color: z.string(),
});

const arrayStateSchema = z.object({
  name: z.string(),
  cells: z.array(cellSchema),
  pointers: z.array(pointerSchema),
});

const hashMapEntrySchema = z.object({
  key: z.string(),
  value: z.union([z.string(), z.number()]),
  highlighted: z.boolean(),
  color: z.string().optional(),
});

const hashMapStateSchema = z.object({
  name: z.string(),
  entries: z.array(hashMapEntrySchema),
});

const variableSchema = z.object({
  name: z.string(),
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]),
  changed: z.boolean(),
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

async function callGemini(model: ReturnType<InstanceType<typeof GoogleGenerativeAI>["getGenerativeModel"]>, prompt: string): Promise<string> {
  const result = await model.generateContent(prompt);
  return result.response.text();
}

export async function analyzeProblem(problemText: string): Promise<AnalysisResult> {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    throw new AnalysisError("VITE_GEMINI_API_KEY is not set. Please add it to your .env.local file.");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: SYSTEM_PROMPT,
  });

  let rawText: string;
  try {
    rawText = await callGemini(model, buildUserPrompt(problemText));
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new AnalysisError(`Gemini API error: ${detail}`, err);
  }

  const stripped = stripMarkdownFences(rawText);

  let parsed: unknown;
  try {
    parsed = JSON.parse(stripped);
  } catch {
    let retryText: string;
    try {
      retryText = await callGemini(model, buildRetryPrompt(problemText));
    } catch (err) {
      throw new AnalysisError("Gemini API call failed on retry.", err);
    }

    const strippedRetry = stripMarkdownFences(retryText);
    try {
      parsed = JSON.parse(strippedRetry);
    } catch (err) {
      throw new AnalysisError(
        "Could not parse the AI response as JSON after two attempts. The model may be having trouble. Please try again.",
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
