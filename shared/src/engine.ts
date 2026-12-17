import type {
  LeverName,
  LineResult,
  ModelInfo,
  ModelOption,
  QualityNeed,
  TaskType,
  Tier,
  WorkloadLine,
  WorkloadResult,
} from "./types.js";

const MILLION = 1_000_000;

export const CACHE_HIT_RATE = 0.9;
export const COMMITTED_DISCOUNT = 0.2;

/** Share of requests assumed "easy" enough for a small model. Tune and justify in docs. */
export const ROUTING_EASY_SHARE: Record<TaskType, number> = {
  chat: 0.5,
  classification: 0,
  summarisation: 0.3,
  code: 0.2,
  rag: 0.4,
  agentic: 0.1,
};

const MAX_TIER: Record<QualityNeed, Tier> = {
  frontier: 1,
  good_enough: 2,
  cheapest: 3,
};

interface Slice {
  model: ModelInfo;
  share: number;
}

interface Options {
  caching: boolean;
  batch: boolean;
}

const NO_LEVERS: Options = { caching: false, batch: false };

function sliceCost(line: WorkloadLine, slice: Slice, opts: Options): number {
  const { model } = slice;
  const requests = line.requestsPerMonth * slice.share;

  let prefixShare = 0;
  let prefixRate = 0;
  if (opts.caching && model.cacheReadPerM !== undefined) {
    prefixShare = line.repeatedPrefixShare;
    const writeRate = model.cacheWritePerM ?? model.inputPerM;
    prefixRate =
      CACHE_HIT_RATE * model.cacheReadPerM + (1 - CACHE_HIT_RATE) * writeRate;
  }
  const inputRate =
    (1 - prefixShare) * model.inputPerM + prefixShare * prefixRate;
  const perRequest =
    (line.inputTokens * inputRate + line.outputTokens * model.outputPerM) /
    MILLION;

  const batchShare =
    opts.batch && model.batchMultiplier !== undefined ? line.batchableShare : 0;
  const multiplier = 1 - batchShare * (1 - (model.batchMultiplier ?? 1));

  return requests * perRequest * multiplier;
}

function price(line: WorkloadLine, slices: Slice[], opts: Options): number {
  return slices.reduce((sum, s) => sum + sliceCost(line, s, opts), 0);
}

export function analyzeLine(
  line: WorkloadLine,
  catalog: ModelInfo[],
): LineResult {
  const current = catalog.find((m) => m.id === line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);

  const base = (m: ModelInfo) => price(line, [{ model: m, share: 1 }], NO_LEVERS);
  const byCost = (a: ModelInfo, b: ModelInfo) => base(a) - base(b);
  const currentCost = base(current);

  // 1. Downgrade: cheapest model whose tier meets the quality need.
  const maxTier = MAX_TIER[line.quality];
  const candidates = catalog
    .filter((m) => {
      const t = m.tiers[line.task];
      return t !== undefined && t <= maxTier;
    })
    .sort(byCost);
  const cheapest = candidates[0];
  const target =
    cheapest && base(cheapest) < currentCost ? cheapest : current;

  // 2. Routing: send an "easy" share to the cheapest usable small model.
  const easyShare =
    line.quality === "frontier" ? 0 : ROUTING_EASY_SHARE[line.task];
  const small = catalog
    .filter((m) => m.tiers[line.task] !== undefined)
    .sort(byCost)[0];
  const routeTo =
    easyShare > 0 && small && small.id !== target.id && base(small) < base(target)
      ? small
      : undefined;
  const routedShare = routeTo ? easyShare : 0;

  const direct: Slice[] = [{ model: target, share: 1 }];
  const routed: Slice[] = routeTo
    ? [
        { model: target, share: 1 - routedShare },
        { model: routeTo, share: routedShare },
      ]
    : direct;

  // Each cost builds on the previous one, so lever savings cannot overlap.
  const c0 = currentCost;
  const c1 = price(line, direct, NO_LEVERS);
  const c2 = price(line, routed, NO_LEVERS);
  const c3 = price(line, routed, { caching: true, batch: false });
  const c4 = price(line, routed, { caching: true, batch: true });
  const c5 = c4 * (1 - COMMITTED_DISCOUNT);

  const levers: Record<LeverName, number> = {
    downgrade: c0 - c1,
    routing: c1 - c2,
    caching: c2 - c3,
    batch: c3 - c4,
    committed: c4 - c5,
  };

  const topOptions: ModelOption[] = candidates.slice(0, 3).map((m) => ({
    modelId: m.id,
    monthlyCost: base(m),
    tier: m.tiers[line.task] as Tier,
    savingsVsCurrent: currentCost - base(m),
  }));

  return {
    lineId: line.id,
    currentMonthly: c0,
    optimisedMonthly: c5,
    recommendedModelId: target.id,
    routedToModelId: routeTo?.id,
    routedShare,
    levers,
    topOptions,
    reason: buildReason(current, target, routeTo, levers),
  };
}

function buildReason(
  current: ModelInfo,
  target: ModelInfo,
  routeTo: ModelInfo | undefined,
  levers: Record<LeverName, number>,
): string {
  const parts: string[] = [];
  if (target.id !== current.id) {
    parts.push(`${target.name} meets your quality bar at a lower price than ${current.name}`);
  } else {
    parts.push(`${current.name} is already the cheapest option that meets your quality bar`);
  }
  if (routeTo) parts.push(`routing easy requests to ${routeTo.name} saves more`);
  if (levers.caching > 0) parts.push("caching the repeated prefix cuts input cost");
  if (levers.batch > 0) parts.push("batch pricing applies to the traffic that can wait");
  return parts.join("; ") + ".";
}

export function verdictFor(monthlySavings: number): WorkloadResult["verdict"] {
  if (monthlySavings >= 1000) return "meterline";
  if (monthlySavings < 50) return "efficient";
  return "normal";
}

export function analyzeWorkload(
  lines: WorkloadLine[],
  catalog: ModelInfo[],
): WorkloadResult {
  const results = lines.map((l) => analyzeLine(l, catalog));
  const sum = (pick: (r: LineResult) => number) =>
    results.reduce((t, r) => t + pick(r), 0);

  const currentMonthly = sum((r) => r.currentMonthly);
  const optimisedMonthly = sum((r) => r.optimisedMonthly);
  const monthlySavings = currentMonthly - optimisedMonthly;

  const leverTotals: Record<LeverName, number> = {
    downgrade: sum((r) => r.levers.downgrade),
    routing: sum((r) => r.levers.routing),
    caching: sum((r) => r.levers.caching),
    batch: sum((r) => r.levers.batch),
    committed: sum((r) => r.levers.committed),
  };

  return {
    lines: results,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    leverTotals,
    verdict: verdictFor(monthlySavings),
  };
}