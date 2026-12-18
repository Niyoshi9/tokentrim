import type { ModelInfo, TaskType, Tier } from "./types.js";

const TASKS: TaskType[] = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
];

/** Same tier for every task, with per-task overrides. undefined = unsuitable. */
export function tiers(
  base: Tier,
  overrides: Partial<Record<TaskType, Tier | undefined>> = {},
): ModelInfo["tiers"] {
  const out: ModelInfo["tiers"] = {};
  for (const t of TASKS) out[t] = base;
  return { ...out, ...overrides };
}

const CHECKED = "2026-12-18";
const SMALL = { agentic: undefined, code: undefined } as const;

export const MODELS: ModelInfo[] = [
  // ---------- Anthropic ----------
  {
    id: "anthropic-fable-5-2", provider: "Anthropic", name: "Claude Fable 5.2",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.2, cacheWritePerM: 10,
    batchMultiplier: 0.5, tiers: tiers(1),
    priceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", checkedOn: CHECKED,
  },
  {
    id: "anthropic-sonnet-5-5", provider: "Anthropic", name: "Claude Sonnet 5.5",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1, cacheWritePerM: 2.5,
    batchMultiplier: 0.5, tiers: tiers(2),
    priceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", checkedOn: CHECKED,
  },
  {
    // Prices for prompts up to 100K tokens. Over 100K: $0.50 in / $2.50 out.
    id: "anthropic-haiku-5-5", provider: "Anthropic", name: "Claude Haiku 5.5",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01, cacheWritePerM: 0.125,
    batchMultiplier: 0.5, tiers: tiers(3, { agentic: undefined }),
    priceUrl: "https://platform.claude.com/docs/en/about-claude/pricing", checkedOn: CHECKED,
  },

  // ---------- OpenAI (short-context rates, up to 272K input tokens) ----------
  {
    id: "openai-gpt-6-3-astra", provider: "OpenAI", name: "GPT-6.3 Astra",
    inputPerM: 8, outputPerM: 40, cacheReadPerM: 0.4,
    batchMultiplier: 0.5, tiers: tiers(1),
    priceUrl: "https://developers.openai.com/api/docs/pricing", checkedOn: CHECKED,
  },
  {
    id: "openai-gpt-6-2-sol", provider: "OpenAI", name: "GPT-6.2 Sol",
    inputPerM: 2, outputPerM: 10, cacheReadPerM: 0.1,
    batchMultiplier: 0.5, tiers: tiers(2),
    priceUrl: "https://developers.openai.com/api/docs/pricing", checkedOn: CHECKED,
  },
  {
    id: "openai-gpt-6-luna", provider: "OpenAI", name: "GPT-6 Luna",
    inputPerM: 0.1, outputPerM: 0.5, cacheReadPerM: 0.01,
    batchMultiplier: 0.5, tiers: tiers(3, SMALL),
    priceUrl: "https://developers.openai.com/api/docs/pricing", checkedOn: CHECKED,
  },

  // ---------- Google Gemini (implicit caching: no write fee until 2027-01-12) ----------
  {
    id: "google-gemini-4-carbon", provider: "Google", name: "Gemini 4 Carbon",
    inputPerM: 4, outputPerM: 20, cacheReadPerM: 0.2,
    batchMultiplier: 0.5, tiers: tiers(1),
    priceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checkedOn: CHECKED,
  },
  {
    id: "google-gemini-4-hydrogen", provider: "Google", name: "Gemini 4 Hydrogen",
    inputPerM: 1.5, outputPerM: 7.5, cacheReadPerM: 0.075,
    batchMultiplier: 0.5, tiers: tiers(2),
    priceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checkedOn: CHECKED,
  },
  {
    id: "google-gemini-3-5-flash-lite", provider: "Google", name: "Gemini 3.5 Flash-Lite",
    inputPerM: 0.3, outputPerM: 2.5, cacheReadPerM: 0.03,
    batchMultiplier: 0.5, tiers: tiers(3, SMALL),
    priceUrl: "https://ai.google.dev/gemini-api/docs/pricing", checkedOn: CHECKED,
  },

  // ---------- Mistral ----------
  {
    id: "mistral-large-4", provider: "Mistral", name: "Mistral Large 4",
    inputPerM: 0.7, outputPerM: 2.1, cacheReadPerM: 0.07,
    batchMultiplier: 0.5, tiers: tiers(2),
    priceUrl: "https://docs.mistral.ai/inference/pricing", checkedOn: CHECKED,
  },
  {
    id: "mistral-5-flash", provider: "Mistral", name: "Mistral 5 Flash",
    inputPerM: 0.21, outputPerM: 0.6, cacheReadPerM: 0.025,
    batchMultiplier: 0.5, tiers: tiers(3, { agentic: undefined }),
    priceUrl: "https://docs.mistral.ai/inference/pricing", checkedOn: CHECKED,
  },
  {
    id: "mistral-5-nano", provider: "Mistral", name: "Mistral 5 Nano",
    inputPerM: 0.105, outputPerM: 0.3, cacheReadPerM: 0.0125,
    batchMultiplier: 0.5, tiers: tiers(3, { ...SMALL, rag: undefined }),
    priceUrl: "https://docs.mistral.ai/inference/pricing", checkedOn: CHECKED,
  },

  // ---------- DeepSeek (peak-hour list rates; off-peak is half) ----------
  {
    id: "deepseek-v4-pro", provider: "DeepSeek", name: "DeepSeek V4 Pro",
    inputPerM: 1.32, outputPerM: 3.96, cacheReadPerM: 0.044, tiers: tiers(2),
    priceUrl: "https://api-docs.deepseek.com/quick_start/pricing", checkedOn: CHECKED,
  },
  {
    id: "deepseek-flash", provider: "DeepSeek", name: "DeepSeek V4.1 Flash",
    inputPerM: 0.3, outputPerM: 1.2, cacheReadPerM: 0.006, tiers: tiers(3),
    priceUrl: "https://api-docs.deepseek.com/quick_start/pricing", checkedOn: CHECKED,
  },

  // ---------- Open-weight models hosted on Groq ----------
  // Groq docs say batch and cached-input discounts don't stack, and the engine
  // can't model that yet, so batch is left out here to avoid overstating savings.
  {
    id: "groq-qwen-3-8-27b", provider: "Groq (open-weight)", name: "Qwen 3.8 27B (Groq, preview)",
    inputPerM: 0.8, outputPerM: 4, tiers: tiers(2),
    priceUrl: "https://console.groq.com/docs/models", checkedOn: CHECKED,
  },
  {
    id: "groq-gpt-oss-120b", provider: "Groq (open-weight)", name: "GPT-OSS 120B (Groq)",
    inputPerM: 0.15, outputPerM: 0.6, cacheReadPerM: 0.075, tiers: tiers(2),
    priceUrl: "https://console.groq.com/docs/models", checkedOn: CHECKED,
  },
  {
    id: "groq-gpt-oss-20b", provider: "Groq (open-weight)", name: "GPT-OSS 20B (Groq)",
    inputPerM: 0.075, outputPerM: 0.3, cacheReadPerM: 0.037, tiers: tiers(3, SMALL),
    priceUrl: "https://console.groq.com/docs/models", checkedOn: CHECKED,
  },
];

export function modelById(id: string): ModelInfo | undefined {
  return MODELS.find((m) => m.id === id);
}