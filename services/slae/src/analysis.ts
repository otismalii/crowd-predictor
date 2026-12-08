import type { SlaeEvidence, ResearchVerdict } from "./contracts";

export type OutcomeProbabilities = Readonly<{
  home: number;
  draw: number;
  away: number;
}>;

export type AnalysisQuality = Readonly<{
  completeness: number | null;
  freshnessSeconds: number | null;
  missingFields: readonly string[];
}>;

export type AnalysisReadiness = Readonly<{
  quality: AnalysisQuality;
  evidence: readonly SlaeEvidence[];
  calibrationStatus: "unvalidated" | "in_progress" | "validated" | "rejected";
}>;

export type DetectorConfig = Readonly<{
  minimumCompleteness: number;
  maximumEvidenceAgeSeconds: number;
  minimumEvidenceRecords: number;
  minimumDrawProbability: number;
  minimumDrawMarketEdge: number;
  minimumFavouriteProbability: number;
  minimumUnderdogProbability: number;
  minimumUnderdogMarketEdge: number;
}>;

export const DEFAULT_DETECTOR_CONFIG: DetectorConfig = Object.freeze({
  minimumCompleteness: 0.8,
  maximumEvidenceAgeSeconds: 86_400,
  minimumEvidenceRecords: 2,
  minimumDrawProbability: 0.28,
  minimumDrawMarketEdge: 0.04,
  minimumFavouriteProbability: 0.45,
  minimumUnderdogProbability: 0.18,
  minimumUnderdogMarketEdge: 0.08,
});

export type DrawTrapAnalysis = Readonly<{
  verdict: ResearchVerdict;
  modelDrawProbability: number | null;
  marketDrawProbability: number | null;
  drawProbabilityEdge: number | null;
  marketFavourite: "home" | "away" | null;
  modelFavouriteProbability: number | null;
  reasons: readonly string[];
  limitations: readonly string[];
}>;

export type UpsetAnalysis = Readonly<{
  verdict: ResearchVerdict;
  underdog: "home" | "away" | null;
  modelUnderdogProbability: number | null;
  marketUnderdogProbability: number | null;
  underdogProbabilityEdge: number | null;
  reasons: readonly string[];
  limitations: readonly string[];
}>;

function assertDistribution(value: OutcomeProbabilities, label: string): void {
  const entries = [value.home, value.draw, value.away];
  if (entries.some((item) => !Number.isFinite(item) || item < 0 || item > 1)) {
    throw new Error(`${label} probabilities must be finite values between zero and one.`);
  }
  const total = entries.reduce((sum, item) => sum + item, 0);
  if (Math.abs(total - 1) > 1e-6) {
    throw new Error(`${label} 1X2 probabilities must sum to 1 (received ${total}).`);
  }
}

function readinessIssues(readiness: AnalysisReadiness, config: DetectorConfig): string[] {
  const issues: string[] = [];
  if (readiness.quality.completeness === null || readiness.quality.completeness < config.minimumCompleteness) {
    issues.push("DATA_COMPLETENESS_BELOW_THRESHOLD");
  }
  if (readiness.quality.freshnessSeconds === null || readiness.quality.freshnessSeconds > config.maximumEvidenceAgeSeconds) {
    issues.push("CRITICAL_INPUTS_STALE_OR_UNDATED");
  }
  if (readiness.quality.missingFields.length > 0) {
    issues.push("REQUIRED_FIELDS_MISSING");
  }
  if (readiness.evidence.length < config.minimumEvidenceRecords) {
    issues.push("INSUFFICIENT_INDEPENDENT_EVIDENCE");
  }
  return issues;
}

function verdictForCandidate(
  candidate: boolean,
  issues: readonly string[],
  calibrationStatus: AnalysisReadiness["calibrationStatus"],
): ResearchVerdict {
  if (issues.length > 0 || calibrationStatus === "rejected") return "unresolved";
  if (!candidate) return calibrationStatus === "validated" ? "false_alarm" : "unresolved";
  return calibrationStatus === "validated" ? "confirmed" : "threat";
}

export function evaluateDrawTrap(
  model: OutcomeProbabilities,
  market: OutcomeProbabilities,
  readiness: AnalysisReadiness,
  config: DetectorConfig = DEFAULT_DETECTOR_CONFIG,
): DrawTrapAnalysis {
  assertDistribution(model, "Model");
  assertDistribution(market, "Market");

  const marketFavourite = market.home === market.away ? null : market.home > market.away ? "home" : "away";
  const modelFavouriteProbability = marketFavourite ? model[marketFavourite] : null;
  const edge = model.draw - market.draw;
  const issues = readinessIssues(readiness, config);
  const candidate =
    marketFavourite !== null &&
    market[marketFavourite] >= config.minimumFavouriteProbability &&
    model.draw >= config.minimumDrawProbability &&
    edge >= config.minimumDrawMarketEdge &&
    model[marketFavourite] < market[marketFavourite];

  const reasons: string[] = [];
  if (marketFavourite) reasons.push(`MARKET_FAVOURITE:${marketFavourite.toUpperCase()}`);
  if (model.draw >= config.minimumDrawProbability) reasons.push("MODEL_DRAW_PROBABILITY_ELEVATED");
  if (edge >= config.minimumDrawMarketEdge) reasons.push("DRAW_PROBABILITY_EXCEEDS_MARKET_BASELINE");
  if (candidate) reasons.push("FAVOURITE_WIN_PROBABILITY_IS_BELOW_MARKET_BASELINE");

  return Object.freeze({
    verdict: verdictForCandidate(candidate, issues, readiness.calibrationStatus),
    modelDrawProbability: model.draw,
    marketDrawProbability: market.draw,
    drawProbabilityEdge: edge,
    marketFavourite,
    modelFavouriteProbability,
    reasons: Object.freeze(reasons),
    limitations: Object.freeze(issues),
  });
}

export function evaluateMajorUpset(
  model: OutcomeProbabilities,
  market: OutcomeProbabilities,
  readiness: AnalysisReadiness,
  config: DetectorConfig = DEFAULT_DETECTOR_CONFIG,
): UpsetAnalysis {
  assertDistribution(model, "Model");
  assertDistribution(market, "Market");

  const underdog = market.home === market.away ? null : market.home < market.away ? "home" : "away";
  const modelProbability = underdog ? model[underdog] : null;
  const marketProbability = underdog ? market[underdog] : null;
  const edge = modelProbability !== null && marketProbability !== null ? modelProbability - marketProbability : null;
  const issues = readinessIssues(readiness, config);
  const candidate =
    underdog !== null &&
    modelProbability !== null &&
    marketProbability !== null &&
    modelProbability >= config.minimumUnderdogProbability &&
    edge !== null &&
    edge >= config.minimumUnderdogMarketEdge;

  const reasons: string[] = [];
  if (underdog) reasons.push(`MARKET_UNDERDOG:${underdog.toUpperCase()}`);
  if (modelProbability !== null && modelProbability >= config.minimumUnderdogProbability) {
    reasons.push("UNDERDOG_HAS_NON_TRIVIAL_MODEL_WIN_PROBABILITY");
  }
  if (edge !== null && edge >= config.minimumUnderdogMarketEdge) {
    reasons.push("UNDERDOG_PROBABILITY_EXCEEDS_MARKET_BASELINE");
  }

  return Object.freeze({
    verdict: verdictForCandidate(candidate, issues, readiness.calibrationStatus),
    underdog,
    modelUnderdogProbability: modelProbability,
    marketUnderdogProbability: marketProbability,
    underdogProbabilityEdge: edge,
    reasons: Object.freeze(reasons),
    limitations: Object.freeze(issues),
  });
}
