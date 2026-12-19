import { z } from "zod";
import { MODELS } from "./models.js";
import type { WorkloadLine } from "./types.js";

const knownIds = new Set(MODELS.map((m) => m.id));
const share = z.number().min(0).max(1);

export const IntakeLineSchema = z.object({
  modelId: z.string().refine((id) => knownIds.has(id), "unknown model id"),
  requestsPerMonth: z.number().int().min(0).max(1_000_000_000),
  inputTokens: z.number().int().min(0).max(2_000_000),
  outputTokens: z.number().int().min(0).max(500_000),
  task: z.enum(["chat", "classification", "summarisation", "code", "rag", "agentic"]),
  quality: z.enum(["frontier", "good_enough", "cheapest"]),
  repeatedPrefixShare: share,
  batchableShare: share,
  inferred: z.array(z.string()).default([]),
});

export const IntakeSchema = z.object({
  lines: z.array(IntakeLineSchema).min(1).max(10),
});

export type IntakeLine = WorkloadLine & { inferred: string[] };
export type IntakeParse =
  | { ok: true; lines: IntakeLine[] }
  | { ok: false; error: string };

/** Pulls a JSON object out of model text, tolerating ```json fences and chatter. */
export function extractJson(text: string): unknown {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("no JSON object found");
  return JSON.parse(text.slice(start, end + 1));
}

export function parseIntake(text: string): IntakeParse {
  let raw: unknown;
  try {
    raw = extractJson(text);
  } catch {
    return { ok: false, error: "response was not valid JSON" };
  }
  const result = IntakeSchema.safeParse(raw);
  if (!result.success) {
    return { ok: false, error: "response did not match the expected schema" };
  }
  const tag = Math.random().toString(36).slice(2, 8);
  return {
    ok: true,
    lines: result.data.lines.map((l, i) => ({ ...l, id: `ai-${tag}-${i}` })),
  };
}