import { describe, expect, it } from "vitest";
import { buildPoissonOutcomeProbabilities, scoreOutcome } from "@/lib/superLogik";

describe("Super Logik form model", () => {
  it("produces complete probability distributions for supported markets", () => {
    const result = buildPoissonOutcomeProbabilities(1.45, 1.1);
    for (const distribution of Object.values(result)) {
      expect(Object.values(distribution).reduce((sum, value) => sum + value, 0)).toBeCloseTo(1, 10);
      expect(Object.values(distribution).every((value) => value >= 0 && value <= 1)).toBe(true);
    }
  });

  it("produces distinct 1X2 probabilities for an asymmetric fixture", () => {
    const result = buildPoissonOutcomeProbabilities(2.1, 0.7);
    expect(result["1x2"].home).toBeGreaterThan(result["1x2"].away);
    expect(result["1x2"].home + result["1x2"].draw + result["1x2"].away).toBeCloseTo(1, 10);
  });

  it("scores a correct high-probability outcome lower than a surprising outcome", () => {
    const distribution = { home: 0.7, draw: 0.2, away: 0.1 };
    const correct = scoreOutcome(distribution, "home");
    const surprise = scoreOutcome(distribution, "away");
    expect(correct.brierScore).toBeLessThan(surprise.brierScore);
    expect(correct.logLoss).toBeLessThan(surprise.logLoss);
  });

  it("rejects invalid probabilities and unknown outcomes", () => {
    expect(() => scoreOutcome({ home: 1.2, away: -0.2 }, "home")).toThrow();
    expect(() => scoreOutcome({ home: 0.6, away: 0.4 }, "draw")).toThrow();
    expect(() => buildPoissonOutcomeProbabilities(0, 1)).toThrow();
  });
});
