import { describe, expect, it } from "vitest";
import {
  mergePredictionSelections,
  parsePredictionDraftBackup,
  serializePredictionDraftBackup,
} from "@/contexts/PredictionSlipContext";
import type { PredictionSelection } from "@/types/sportsbook";

const draft = (overrides: Partial<PredictionSelection> = {}): PredictionSelection => ({
  matchId: "fixture-1",
  market: "1x2",
  selection: "home",
  line: null,
  modelImpliedReference: 2.15,
  matchLabel: "Home FC vs Away FC",
  marketLabel: "Match result",
  selectionLabel: "Home FC win",
  kickoffAt: "2026-12-26T15:00:00.000Z",
  priceSource: "model_fair_price",
  ...overrides,
});

describe("prediction draft backup portability", () => {
  it("round-trips versioned prediction-only backups", () => {
    const source = [draft(), draft({ matchId: "fixture-2", selection: "draw", modelImpliedReference: 3.4 })];
    const raw = serializePredictionDraftBackup(source);
    const parsed = JSON.parse(raw);

    expect(parsed.format).toBe("betwise-prediction-drafts");
    expect(parsed.version).toBe(1);
    expect(parsed.selections).toHaveLength(2);
    expect(parsed).not.toHaveProperty("externalWagerRecords");
    expect(parsed).not.toHaveProperty("wallet");
    expect(parsed).not.toHaveProperty("transactions");
    expect(parsePredictionDraftBackup(raw)).toEqual(source);
  });

  it("normalizes legacy odds fields when restoring old browser drafts", () => {
    const legacySelection = {
      ...draft(),
      modelImpliedReference: undefined,
      odds: 2.15,
      priceSource: undefined,
    };
    const raw = JSON.stringify({
      format: "betwise-prediction-drafts",
      version: 1,
      selections: [legacySelection],
    });

    expect(parsePredictionDraftBackup(raw)[0].modelImpliedReference).toBe(2.15);
  });

  it("rejects invalid JSON, unsupported versions and empty backups", () => {
    expect(() => parsePredictionDraftBackup("{")).toThrow("not valid JSON");
    expect(() => parsePredictionDraftBackup(JSON.stringify({
      format: "betwise-prediction-drafts",
      version: 99,
      selections: [draft()],
    }))).toThrow("Unsupported");
    expect(() => parsePredictionDraftBackup(JSON.stringify({
      format: "betwise-prediction-drafts",
      version: 1,
      selections: [],
    }))).toThrow("No valid prediction drafts");
  });

  it("caps imported selection counts before processing", () => {
    const raw = JSON.stringify({
      format: "betwise-prediction-drafts",
      version: 1,
      selections: Array.from({ length: 501 }, (_, index) => draft({ matchId: "fixture-" + index })),
    });
    expect(() => parsePredictionDraftBackup(raw)).toThrow("limit is 500");
  });

  it("keeps existing local choices when merging an import", () => {
    const current = [draft({ modelImpliedReference: 2.15 })];
    const imported = [
      draft({ modelImpliedReference: 3.25 }),
      draft({ matchId: "fixture-2", modelImpliedReference: 1.85 }),
    ];

    expect(mergePredictionSelections(current, imported)).toEqual([
      draft({ modelImpliedReference: 2.15 }),
      draft({ matchId: "fixture-2", modelImpliedReference: 1.85 }),
    ]);
  });
});
