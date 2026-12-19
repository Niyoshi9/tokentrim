import { describe, it, expect } from "vitest";
import { parseIntake } from "./intake.js";
import { MODELS } from "./models.js";

const id = MODELS[0]!.id;
const good = {
  lines: [{
    modelId: id, requestsPerMonth: 40000, inputTokens: 3000, outputTokens: 400,
    task: "chat", quality: "good_enough", repeatedPrefixShare: 0.6,
    batchableShare: 0, inferred: ["inputTokens", "outputTokens"],
  }],
};

describe("intake validation", () => {
  it("accepts valid JSON and keeps the inferred field list", () => {
    const r = parseIntake(JSON.stringify(good));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0]!.inferred).toEqual(["inputTokens", "outputTokens"]);
      expect(r.lines[0]!.id).toBeTruthy();
    }
  });

  it("accepts JSON wrapped in code fences", () => {
    const r = parseIntake("```json\n" + JSON.stringify(good) + "\n```");
    expect(r.ok).toBe(true);
  });

  it("rejects a hallucinated model id", () => {
    const bad = { lines: [{ ...good.lines[0], modelId: "gpt-4-turbo" }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects out-of-range shares and negative volumes", () => {
    const bad = { lines: [{ ...good.lines[0], repeatedPrefixShare: 1.5, requestsPerMonth: -5 }] };
    expect(parseIntake(JSON.stringify(bad)).ok).toBe(false);
  });

  it("rejects non-JSON text", () => {
    expect(parseIntake("Sorry, I can't help with that.").ok).toBe(false);
  });
});