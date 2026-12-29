import { describe, expect, it } from "vitest";
import { formatLiveScore } from "@/lib/fixturePresentation";

describe("formatLiveScore", () => {
  it("renders missing scores as unknown instead of zero", () => {
    expect(formatLiveScore(null, null)).toBe("— : —");
    expect(formatLiveScore(undefined, 1)).toBe("— : 1");
    expect(formatLiveScore(2, null)).toBe("2 : —");
  });

  it("preserves real zero scores", () => {
    expect(formatLiveScore(0, 0)).toBe("0 : 0");
  });
});
