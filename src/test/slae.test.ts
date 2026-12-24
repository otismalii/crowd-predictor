import { describe, expect, it } from "vitest";
import {
  parseSlaeReport,
  safeParseSlaeReport,
  type SlaeEvidence,
} from "../../services/slae/src/contracts";
import {
  evaluateDrawTrap,
  evaluateMajorUpset,
  type AnalysisReadiness,
  type OutcomeProbabilities,
} from "../../services/slae/src/analysis";
import { buildSlaeReport } from "../../services/slae/src/report-builder";

const evidence: SlaeEvidence[] = [
  {
    evidence_id: "ev-form",
    claim: "Recent opponent-adjusted performance supports the scenario.",
    source: "Independent match-results dataset",
    source_url: "https://example.com/matches",
    observed_at: "2026-12-08T08:00:00Z",
    direction: "supports",
    relevance: 0.9,
  },
  {
    evidence_id: "ev-market",
    claim: "The independently observed market baseline differs from the model estimate.",
    source: "Independent odds snapshot",
    source_url: "https://example.com/odds",
    observed_at: "2026-12-08T08:05:00Z",
    direction: "supports",
    relevance: 0.8,
  },
];

const ready = (calibrationStatus: AnalysisReadiness["calibrationStatus"] = "unvalidated"): AnalysisReadiness => ({
  quality: { completeness: 0.95, freshnessSeconds: 300, missingFields: [] },
  evidence,
  calibrationStatus,
});

const validReport = () => ({
  engine: "SUPER_LOGIK_ADVERSARIAL_ENGINE",
  engine_version: "1.0.0",
  report_id: "SLAE-20261208-001",
  fixture_id: "fixture-001",
  published_at: "2026-12-08T08:10:00Z",
  research_status: "completed",
  data_quality: { completeness: 0.95, freshness: 300, missing_fields: [] },
  draw_intelligence: { probability: 0.34, trap_class: ["D1"], verdict: "threat", evidence },
  upset_intelligence: { underdog_win_probability: 0.3, upset_classes: ["U1"], verdict: "unresolved", evidence },
  probability_comparison: {
    model_1x2: { home: 0.36, draw: 0.34, away: 0.3 },
    market_1x2: { home: 0.55, draw: 0.25, away: 0.2 },
    market_favourite: "home",
    market_underdog: "away",
    draw_probability_edge: 0.09,
    underdog_probability_edge: 0.1,
  },
  adversarial_findings: [{
    finding_id: "finding-1",
    code: "MARKET_ANCHORING",
    severity: "medium",
    title: "Market anchoring risk",
    description: "The initial favourite price may be over-weighted.",
    evidence_ids: ["ev-market"],
    status: "substantiated",
  }],
  model_uncertainty: 0.2,
  simulation_metadata: {
    method: "Monte Carlo",
    runs: 10000,
    seed: 42,
    completed_at: "2026-12-08T08:09:00Z",
    convergence: "passed",
    assumptions: ["Inputs are pre-kickoff snapshots."],
  },
  validation: { model_version: "slae-screening@1.0.0", calibration_status: "unvalidated" },
  limitations: ["Detector thresholds are research heuristics and are not calibrated."],
});

describe("SLAE report contract", () => {
  it("accepts the supplied report shape with hardened values", () => {
    expect(parseSlaeReport(validReport()).engine).toBe("SUPER_LOGIK_ADVERSARIAL_ENGINE");
  });

  it("rejects unknown fields instead of silently accepting contract drift", () => {
    expect(safeParseSlaeReport({ ...validReport(), logik_prediction: "home" }).success).toBe(false);
  });

  it("rejects confirmed verdicts without validated calibration", () => {
    const report = validReport();
    report.draw_intelligence.verdict = "confirmed";
    expect(safeParseSlaeReport(report).success).toBe(false);
  });

  it("rejects findings that reference evidence absent from the report", () => {
    const report = validReport();
    report.adversarial_findings[0].evidence_ids = ["missing-evidence"];
    expect(safeParseSlaeReport(report).success).toBe(false);
  });

  it("rejects inconsistent model-market edges and probability mismatches", () => {
    const report = validReport();
    report.probability_comparison.draw_probability_edge = 0.2;
    expect(safeParseSlaeReport(report).success).toBe(false);
  });

  it("rejects malformed probabilities and stale evidence for confirmed verdicts", () => {
    const badProbability = validReport();
    badProbability.draw_intelligence.probability = 1.2;
    expect(safeParseSlaeReport(badProbability).success).toBe(false);

    const staleConfirmed = validReport();
    staleConfirmed.validation.calibration_status = "validated";
    staleConfirmed.draw_intelligence.verdict = "confirmed";
    staleConfirmed.data_quality.freshness = 90_000;
    expect(safeParseSlaeReport(staleConfirmed).success).toBe(false);
  });
});

describe("SLAE adversarial detectors", () => {
  it("flags a draw threat only when the independent model and market diverge", () => {
    const model: OutcomeProbabilities = { home: 0.38, draw: 0.38, away: 0.24 };
    const market: OutcomeProbabilities = { home: 0.55, draw: 0.25, away: 0.2 };
    const result = evaluateDrawTrap(model, market, ready());
    expect(result.verdict).toBe("threat");
    expect(result.marketFavourite).toBe("home");
    expect(result.drawProbabilityEdge).toBeCloseTo(0.13);
  });

  it("does not call a draw candidate confirmed before independent calibration", () => {
    const model: OutcomeProbabilities = { home: 0.38, draw: 0.38, away: 0.24 };
    const market: OutcomeProbabilities = { home: 0.55, draw: 0.25, away: 0.2 };
    expect(evaluateDrawTrap(model, market, ready("in_progress")).verdict).toBe("threat");
    expect(evaluateDrawTrap(model, market, ready("validated")).verdict).toBe("confirmed");
  });

  it("flags an underdog threat when its win probability materially exceeds the market baseline", () => {
    const model: OutcomeProbabilities = { home: 0.48, draw: 0.24, away: 0.28 };
    const market: OutcomeProbabilities = { home: 0.6, draw: 0.22, away: 0.18 };
    const result = evaluateMajorUpset(model, market, ready());
    expect(result.verdict).toBe("threat");
    expect(result.underdog).toBe("away");
    expect(result.underdogProbabilityEdge).toBeCloseTo(0.1);
  });

  it("returns unresolved when required evidence is missing or stale", () => {
    const model: OutcomeProbabilities = { home: 0.38, draw: 0.38, away: 0.24 };
    const market: OutcomeProbabilities = { home: 0.55, draw: 0.25, away: 0.2 };
    const weak: AnalysisReadiness = {
      quality: { completeness: 0.5, freshnessSeconds: 100_000, missingFields: ["starting_lineups"] },
      evidence: [],
      calibrationStatus: "validated",
    };
    expect(evaluateDrawTrap(model, market, weak).verdict).toBe("unresolved");
  });

  it("rejects probability distributions that do not sum to one", () => {
    const invalid = { home: 0.5, draw: 0.3, away: 0.3 };
    const valid = { home: 0.4, draw: 0.3, away: 0.3 };
    expect(() => evaluateMajorUpset(invalid, valid, ready())).toThrow();
  });

  it("builds a report with independent probability comparisons and evidence", () => {
    const report = buildSlaeReport({
      reportId: "SLAE-BUILDER-001",
      fixtureId: "fixture-builder",
      publishedAt: "2026-12-08T09:00:00Z",
      modelProbabilities: { home: 0.36, draw: 0.34, away: 0.3 },
      marketProbabilities: { home: 0.55, draw: 0.25, away: 0.2 },
      dataQuality: { completeness: 0.95, freshnessSeconds: 300, missingFields: [] },
      drawEvidence: evidence,
      upsetEvidence: evidence,
      drawTrapClasses: ["D1", "D5"],
      upsetClasses: ["U1"],
      adversarialFindings: [],
      modelUncertainty: 0.2,
      simulationMetadata: {
        method: "Monte Carlo",
        runs: 10000,
        seed: 7,
        completed_at: "2026-12-08T08:59:00Z",
        convergence: "passed",
        assumptions: ["Illustrative deterministic test fixture."],
      },
      modelVersion: "slae-screening@1.0.0",
      calibrationStatus: "unvalidated",
      limitations: ["Thresholds are not calibrated."],
    });
    expect(report.draw_intelligence.verdict).toBe("dual_threat");
    expect(report.upset_intelligence.verdict).toBe("threat");
    expect(report.probability_comparison?.draw_probability_edge).toBeCloseTo(0.09);
  });
});
