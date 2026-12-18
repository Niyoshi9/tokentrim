import { describe, it, expect } from "vitest";
import { MODELS } from "./models.js";

describe("model catalog", () => {
  it("every model has real prices, an https source and a check date", () => {
    for (const m of MODELS) {
      expect(m.inputPerM, m.id).toBeGreaterThan(0);
      expect(m.outputPerM, m.id).toBeGreaterThan(0);
      expect(m.priceUrl, m.id).toMatch(/^https:\/\//);
      expect(m.checkedOn, m.id).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it("has unique ids and at least one tier per model", () => {
    const ids = MODELS.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const m of MODELS) {
      expect(Object.values(m.tiers).some((t) => t !== undefined), m.id).toBe(true);
    }
  });

   it("covers at least 6 providers; at least 5 have 3+ models", () => {
    const counts = new Map<string, number>();
    for (const m of MODELS) counts.set(m.provider, (counts.get(m.provider) ?? 0) + 1);
    expect(counts.size).toBeGreaterThanOrEqual(6);
    for (const [provider, n] of counts) expect(n, provider).toBeGreaterThanOrEqual(2);
    const withThree = [...counts.values()].filter((n) => n >= 3).length;
    expect(withThree).toBeGreaterThanOrEqual(5);
  });
});