export type TaskType =
  | "chat"
  | "classification"
  | "summarisation"
  | "code"
  | "rag"
  | "agentic";

export type QualityNeed = "frontier" | "good_enough" | "cheapest";

/** 1 = frontier, 2 = strong mid-tier, 3 = small but usable. Missing = not suitable. */
export type Tier = 1 | 2 | 3;

export interface ModelInfo {
  id: string;
  provider: string;
  name: string;
  inputPerM: number; // USD per 1M input tokens
  outputPerM: number; // USD per 1M output tokens
  cacheReadPerM?: number;
  cacheWritePerM?: number;
  batchMultiplier?: number; // e.g. 0.5 means batch costs 50% of normal
  tiers: Partial<Record<TaskType, Tier>>;
  priceUrl: string;
  checkedOn: string; // YYYY-MM-DD
}

export interface WorkloadLine {
  id: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  task: TaskType;
  quality: QualityNeed;
  repeatedPrefixShare: number; // 0..1
  batchableShare: number; // 0..1
}

export type LeverName = "downgrade" | "routing" | "caching" | "batch" | "committed";

export interface ModelOption {
  modelId: string;
  monthlyCost: number;
  tier: Tier;
  savingsVsCurrent: number;
}

export interface LineResult {
  lineId: string;
  currentMonthly: number;
  optimisedMonthly: number;
  recommendedModelId: string;
  routedToModelId?: string;
  routedShare: number;
  levers: Record<LeverName, number>;
  topOptions: ModelOption[];
  reason: string;
}

export interface WorkloadResult {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  leverTotals: Record<LeverName, number>;
  verdict: "meterline" | "normal" | "efficient";
}