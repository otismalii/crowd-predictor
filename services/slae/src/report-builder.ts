import {
  SLAE_ENGINE,
  SLAE_ENGINE_VERSION,
  parseSlaeReport,
  type DrawTrapClass,
  type SlaeEvidence,
  type SlaeReport,
  type UpsetClass,
} from "./contracts";
import {
  evaluateDrawTrap,
  evaluateMajorUpset,
  type AnalysisQuality,
  type OutcomeProbabilities,
} from "./analysis";
import type { MatchResearchAssessment } from "./research-types";

export type BuildSlaeReportInput = Readonly<{
  reportId: string;
  fixtureId: string;
  publishedAt: string;
  modelProbabilities: OutcomeProbabilities;
  marketProbabilities: OutcomeProbabilities;
  dataQuality: AnalysisQuality;
  drawEvidence: readonly SlaeEvidence[];
  upsetEvidence: readonly SlaeEvidence[];
  drawTrapClasses: readonly DrawTrapClass[];
  upsetClasses: readonly UpsetClass[];
  adversarialFindings: SlaeReport["adversarial_findings"];
  modelUncertainty: number | null;
  simulationMetadata: SlaeReport["simulation_metadata"];
  modelVersion: string | null;
  calibrationStatus: SlaeReport["validation"]["calibration_status"];
  limitations: readonly string[];
  matchResearch?: MatchResearchAssessment;
}>;

export function buildSlaeReport(input: BuildSlaeReportInput): SlaeReport {
  const readiness = {
    quality: input.dataQuality,
    evidence: [...input.drawEvidence, ...input.upsetEvidence],
    calibrationStatus: input.calibrationStatus,
  };

  const draw = evaluateDrawTrap(input.modelProbabilities, input.marketProbabilities, {
    ...readiness, evidence: input.drawEvidence,
  });
  const upset = evaluateMajorUpset(input.modelProbabilities, input.marketProbabilities, {
    ...readiness, evidence: input.upsetEvidence,
  });

  const bothThreats = (draw.verdict === "threat" || draw.verdict === "confirmed") &&
    (upset.verdict === "threat" || upset.verdict === "confirmed");
  const drawVerdict = bothThreats ? "dual_threat" : draw.verdict;
  const marketFavourite = input.marketProbabilities.home === input.marketProbabilities.away
    ? null : input.marketProbabilities.home > input.marketProbabilities.away ? "home" : "away";
  const marketUnderdog = input.marketProbabilities.home === input.marketProbabilities.away
    ? null : input.marketProbabilities.home < input.marketProbabilities.away ? "home" : "away";
  const matchResearch = input.matchResearch ? {
    fixture_id: input.matchResearch.fixtureId,
    generated_at: input.matchResearch.generatedAt,
    competition_id: input.matchResearch.competitionId,
    season: input.matchResearch.season,
    draw_threat: {
      value: input.matchResearch.drawThreat.value,
      label: input.matchResearch.drawThreat.label,
      is_probability: false as const,
    },
    away_upset_threat: {
      value: input.matchResearch.awayUpsetThreat.value,
      label: input.matchResearch.awayUpsetThreat.label,
      is_probability: false as const,
    },
    home_favourite_fragility: {
      value: input.matchResearch.homeFavouriteFragility.value,
      label: input.matchResearch.homeFavouriteFragility.label,
      is_probability: false as const,
    },
    evidence_quality: {
      value: input.matchResearch.evidenceQuality.value,
      label: input.matchResearch.evidenceQuality.label,
      is_probability: false as const,
    },
    arguments: input.matchResearch.arguments.map((argument) => ({
      code: argument.code, title: argument.title, argument: argument.argument,
      direction: argument.direction, strength: argument.strength,
      evidence_ids: [...argument.evidenceIds],
    })),
    missing_evidence: [...input.matchResearch.missingEvidence],
    limitations: [...input.matchResearch.limitations],
    research_status: input.matchResearch.researchStatus,
  } : undefined;

  const rawReport = {
    engine: SLAE_ENGINE,
    engine_version: SLAE_ENGINE_VERSION,
    report_id: input.reportId,
    fixture_id: input.fixtureId,
    published_at: input.publishedAt,
    research_status: "completed",
    data_quality: {
      completeness: input.dataQuality.completeness,
      freshness: input.dataQuality.freshnessSeconds,
      missing_fields: [...input.dataQuality.missingFields],
    },
    draw_intelligence: {
      probability: input.modelProbabilities.draw,
      trap_class: [...input.drawTrapClasses],
      verdict: drawVerdict,
      evidence: [...input.drawEvidence],
    },
    upset_intelligence: {
      underdog_win_probability: marketUnderdog ? input.modelProbabilities[marketUnderdog] : null,
      upset_classes: [...input.upsetClasses],
      verdict: upset.verdict,
      evidence: [...input.upsetEvidence],
    },
    probability_comparison: {
      model_1x2: { ...input.modelProbabilities },
      market_1x2: { ...input.marketProbabilities },
      market_favourite: marketFavourite,
      market_underdog: marketUnderdog,
      draw_probability_edge: input.modelProbabilities.draw - input.marketProbabilities.draw,
      underdog_probability_edge: marketUnderdog
        ? input.modelProbabilities[marketUnderdog] - input.marketProbabilities[marketUnderdog] : null,
    },
    ...(matchResearch ? { match_research: matchResearch } : {}),
    adversarial_findings: input.adversarialFindings,
    model_uncertainty: input.modelUncertainty,
    simulation_metadata: input.simulationMetadata,
    validation: { model_version: input.modelVersion, calibration_status: input.calibrationStatus },
    limitations: [...input.limitations, ...draw.limitations, ...upset.limitations],
  };

  return parseSlaeReport(rawReport);
}
