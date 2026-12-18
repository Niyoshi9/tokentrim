import { MODELS } from "@tokentrim/shared";
import type { WorkloadLine } from "@tokentrim/shared";

const KEY = "tokentrim:lines:v1";

export function newLine(): WorkloadLine {
  return {
    id: crypto.randomUUID(),
    modelId: MODELS[0]?.id ?? "",
    requestsPerMonth: 10000,
    inputTokens: 1000,
    outputTokens: 300,
    task: "chat",
    quality: "good_enough",
    repeatedPrefixShare: 0.3,
    batchableShare: 0,
  };
}

export function loadLines(): WorkloadLine[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [newLine()];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [newLine()];
    const known = new Set(MODELS.map((m) => m.id));
    const valid = (data as WorkloadLine[]).filter(
      (l) => l && typeof l.id === "string" && known.has(l.modelId),
    );
    return valid.length > 0 ? valid : [newLine()];
  } catch {
    return [newLine()];
  }
}

export function saveLines(lines: WorkloadLine[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage can be blocked (private mode). The app still works without it.
  }
}