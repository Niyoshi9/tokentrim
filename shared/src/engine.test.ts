import { describe, it, expect } from "vitest";
import { analyzeLine, analyzeWorkload, verdictFor } from "./engine.js";
import type { ModelInfo, WorkloadLine } from "./types.js";

const meta = { provider: "test", priceUrl: "https://example.com", checkedOn: "2026-12-16" };

const A: ModelInfo = {
  ...meta, id: "a", name: "Model A",
  inputPerM: 10, outputPerM: 30, cacheReadPerM: 1, cacheWritePerM: 12.5, batchMultiplier: 0.5,
  tiers: { chat: 1 },
};
const B: ModelInfo = {
  ...meta, id: "b", name: "Model B",
  inputPerM: 1, outputPerM: 3, batchMultiplier: 0.5,
  tiers: { chat: 2 },
};
const C: ModelInfo = {
  ...meta, id: "c", name: "Model C",
  inputPerM: 0.1, outputPerM: 0.3,
  tiers: { chat: 3 },
};
const catalog = [A, B, C];

const line = (over: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "l1", modelId: "a", requestsPerMonth: 1000,
  inputTokens: 1000, outputTokens: 500,
  task: "chat", quality: "frontier",
  repeatedPrefixShare: 0, batchableShare: 0,
  ...over,
});

describe("cost engine", () => {
  it("computes current monthly cost from per-token prices", () => {
    // (1000*10 + 500*30) / 1e6 = 0.025 per request * 1000 = 25
    const r = analyzeLine(line(), catalog);
    expect(r.currentMonthly).toBeCloseTo(25, 6);
  });

  it("never downgrades below the required quality tier", () => {
    expect(analyzeLine(line({ quality: "frontier" }), catalog).recommendedModelId).toBe("a");
    expect(analyzeLine(line({ quality: "good_enough" }), catalog).recommendedModelId).toBe("b");
    expect(analyzeLine(line({ quality: "cheapest" }), catalog).recommendedModelId).toBe("c");
  });

  it("prices caching with real read/write rates", () => {
    const r = analyzeLine(line({ repeatedPrefixShare: 0.5 }), catalog);
    // prefix rate = 0.9*1 + 0.1*12.5 = 2.15; input rate = 0.5*10 + 0.5*2.15 = 6.075
    // per request = (1000*6.075 + 500*30)/1e6 = 0.021075 -> 21.075/month
    expect(r.levers.caching).toBeCloseTo(25 - 21.075, 6);
  });

  it("prices batch only on the share that can wait", () => {
    const r = analyzeLine(line({ batchableShare: 0.5 }), catalog);
    // multiplier = 1 - 0.5*(1-0.5) = 0.75 -> 18.75; saving 6.25
    expect(r.levers.batch).toBeCloseTo(6.25, 6);
  });

  it("applies the flat 20% committed discount last", () => {
    const r = analyzeLine(line(), catalog);
    expect(r.levers.committed).toBeCloseTo(5, 6);
    expect(r.optimisedMonthly).toBeCloseTo(20, 6);
  });

  it("does not double-count: lever savings sum to total savings", () => {
    const r = analyzeLine(
      line({ quality: "good_enough", repeatedPrefixShare: 0.6, batchableShare: 0.4 }),
      catalog,
    );
    const leverSum = Object.values(r.levers).reduce((a, b) => a + b, 0);
    expect(leverSum).toBeCloseTo(r.currentMonthly - r.optimisedMonthly, 6);
  });

  it("gives no caching savings when the recommended model has no cache pricing", () => {
    // good_enough -> downgrades to B (no cache pricing); routing target C also has none
    const r = analyzeLine(line({ quality: "good_enough", repeatedPrefixShare: 0.8 }), catalog);
    expect(r.recommendedModelId).toBe("b");
    expect(r.levers.caching).toBe(0);
  });

  it("totals lines and classifies the verdict honestly", () => {
    const w = analyzeWorkload([line(), line({ id: "l2" })], catalog);
    expect(w.currentMonthly).toBeCloseTo(50, 6);
    expect(w.annualSavings).toBeCloseTo(w.monthlySavings * 12, 6);
    expect(verdictFor(1000)).toBe("meterline");
    expect(verdictFor(49.99)).toBe("efficient");
    expect(verdictFor(500)).toBe("normal");
  });
});