import { z } from "zod";

export const SLAE_ENGINE = "SUPER_LOGIK_ADVERSARIAL_ENGINE" as const;
export const SLAE_ENGINE_VERSION = "1.1.0" as const;

const probability = z.number().min(0).max(1);
const signedProbabilityEdge = z.number().min(-1).max(1);

export const OutcomeDistributionSchema = z.object({
  home: probability,
  draw: probability,
  away: probability,
}).strict().superRefine((distribution, ctx) => {
  const total = distribution.home + distribution.draw + distribution.away;
  if (Math.abs(total - 1) > 1e-6) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "1X2 probabilities must sum to 1." });
  }
});

export const EvidenceDirectionSchema = z.enum(["supports", "contradicts", "context"]);
export const EvidenceSchema = z.object({
  evidence_id: z.string().min(1).max(160),
  claim: z.string().min(3).max(2000),
  source: z.string().min(2).max(200),
  source_url: z.string().url().optional(),
  observed_at: z.string().datetime({ offset: true }),
  direction: EvidenceDirectionSchema,
  relevance: probability,
}).strict();

export const DrawTrapClassSchema = z.enum(["D1", "D2", "D3", "D4", "D5", "D6"]);
export const UpsetClassSchema = z.enum(["U1", "U2", "U3", "U4", "U5", "U6", "U7"]);
export const ResearchVerdictSchema = z.enum(["unresolved", "false_alarm", "threat", "confirmed", "dual_threat"]);
export const ResearchStatusSchema = z.enum(["queued", "researching", "completed", "partial", "failed"]);
export const CalibrationStatusSchema = z.enum(["unvalidated", "in_progress", "validated", "rejected"]);

export const DataQualitySchema = z.object({
  completeness: probability.nullable(),
  freshness: z.number().min(0).finite().nullable(),
  missing_fields: z.array(z.string().min(1).max(160)).max(200),
}).strict();

export const DrawIntelligenceSchema = z.object({
  probability: probability.nullable(),
  trap_class: z.array(DrawTrapClassSchema).max(6),
  verdict: ResearchVerdictSchema,
  evidence: z.array(EvidenceSchema).max(100),
}).strict();

export const UpsetIntelligenceSchema = z.object({
  underdog_win_probability: probability.nullable(),
  upset_classes: z.array(UpsetClassSchema).max(7),
  verdict: ResearchVerdictSchema,
  evidence: z.array(EvidenceSchema).max(100),
}).strict();

export const ProbabilityComparisonSchema = z.object({
  model_1x2: OutcomeDistributionSchema,
  market_1x2: OutcomeDistributionSchema,
  market_favourite: z.enum(["home", "away"]).nullable(),
  market_underdog: z.enum(["home", "away"]).nullable(),
  draw_probability_edge: signedProbabilityEdge,
  underdog_probability_edge: signedProbabilityEdge.nullable(),
}).strict();

export const AdversarialFindingSchema = z.object({
  finding_id: z.string().min(1).max(160),
  code: z.string().regex(/^[A-Z][A-Z0-9_]{2,79}$/),
  severity: z.enum(["info", "low", "medium", "high", "critical"]),
  title: z.string().min(3).max(200),
  description: z.string().min(3).max(3000),
  evidence_ids: z.array(z.string().min(1)).max(100),
  status: z.enum(["open", "substantiated", "refuted", "unresolved"]),
}).strict();

export const ResearchIndexSchema = z.object({
  value: z.number().min(0).max(100).nullable(),
  label: z.enum(["low", "moderate", "elevated", "high", "unresolved"]),
  is_probability: z.literal(false),
}).strict();

export const MatchResearchArgumentSchema = z.object({
  code: z.string().regex(/^[A-Z][A-Z0-9_]{2,79}$/),
  title: z.string().min(3).max(200),
  argument: z.string().min(3).max(3000),
  direction: z.enum(["supports_draw", "supports_away", "supports_home", "contradicts", "context"]),
  strength: probability,
  evidence_ids: z.array(z.string().min(1)).max(100),
}).strict();

export const MatchResearchSchema = z.object({
  fixture_id: z.string().min(1).max(200),
  generated_at: z.string().datetime({ offset: true }),
  competition_id: z.string().min(1).max(160),
  season: z.string().min(1).max(40),
  draw_threat: ResearchIndexSchema,
  away_upset_threat: ResearchIndexSchema,
  home_favourite_fragility: ResearchIndexSchema,
  evidence_quality: ResearchIndexSchema,
  arguments: z.array(MatchResearchArgumentSchema).max(100),
  missing_evidence: z.array(z.string().min(1).max(160)).max(200),
  limitations: z.array(z.string().min(1).max(2000)).max(100),
  research_status: z.enum(["researchable", "partial", "unresolved"]),
}).strict();

export const SimulationMetadataSchema = z.object({
  method: z.string().min(2).max(160).nullable(),
  runs: z.number().int().min(0).max(10_000_000),
  seed: z.union([z.string().max(160), z.number().int().safe()]).nullable(),
  completed_at: z.string().datetime({ offset: true }).nullable(),
  convergence: z.enum(["not_run", "not_assessed", "passed", "failed"]).default("not_assessed"),
  assumptions: z.array(z.string().min(1).max(1000)).max(100),
}).strict();

export const ValidationSchema = z.object({
  model_version: z.string().min(1).max(160).nullable(),
  calibration_status: CalibrationStatusSchema,
}).strict();

export const SlaeReportSchema = z.object({
  engine: z.literal(SLAE_ENGINE),
  engine_version: z.string().min(1).max(40),
  report_id: z.string().min(3).max(160),
  fixture_id: z.string().min(1).max(200),
  published_at: z.string().datetime({ offset: true }),
  research_status: ResearchStatusSchema,
  data_quality: DataQualitySchema,
  draw_intelligence: DrawIntelligenceSchema,
  upset_intelligence: UpsetIntelligenceSchema,
  probability_comparison: ProbabilityComparisonSchema.optional(),
  match_research: MatchResearchSchema.optional(),
  adversarial_findings: z.array(AdversarialFindingSchema).max(250),
  model_uncertainty: probability.nullable(),
  simulation_metadata: SimulationMetadataSchema,
  validation: ValidationSchema,
  limitations: z.array(z.string().min(1).max(2000)).max(100),
}).strict().superRefine((report, ctx) => {
  const allEvidence = [...report.draw_intelligence.evidence, ...report.upset_intelligence.evidence];
  const evidenceIds = new Set(allEvidence.map((item) => item.evidence_id));

  for (const item of allEvidence) {
    if (Date.parse(item.observed_at) > Date.parse(report.published_at)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["published_at"], message: `Evidence ${item.evidence_id} was observed after report publication.` });
    }
  }

  for (const finding of report.adversarial_findings) {
    for (const evidenceId of finding.evidence_ids) {
      if (!evidenceIds.has(evidenceId)) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["adversarial_findings"], message: `Finding ${finding.finding_id} references missing evidence ${evidenceId}.` });
      }
    }
  }

  const verdicts = [report.draw_intelligence.verdict, report.upset_intelligence.verdict];
  if (verdicts.some((verdict) => verdict !== "unresolved") && !report.probability_comparison) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["probability_comparison"], message: "A classified draw or upset verdict requires model-versus-market probability comparison." });
  }

  const comparison = report.probability_comparison;
  if (comparison) {
    const { model_1x2: model, market_1x2: market } = comparison;
    const expectedFavourite = market.home === market.away ? null : market.home > market.away ? "home" : "away";
    const expectedUnderdog = market.home === market.away ? null : market.home < market.away ? "home" : "away";
    if (comparison.market_favourite !== expectedFavourite || comparison.market_underdog !== expectedUnderdog) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["probability_comparison"], message: "Market favourite and underdog labels must match the supplied market probabilities." });
    }
    if (Math.abs(comparison.draw_probability_edge - (model.draw - market.draw)) > 1e-6) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["probability_comparison", "draw_probability_edge"], message: "Draw edge must equal model draw probability minus market draw probability." });
    }
    const expectedUnderdogEdge = expectedUnderdog ? model[expectedUnderdog] - market[expectedUnderdog] : null;
    if (expectedUnderdogEdge === null
      ? comparison.underdog_probability_edge !== null
      : comparison.underdog_probability_edge === null || Math.abs(comparison.underdog_probability_edge - expectedUnderdogEdge) > 1e-6) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["probability_comparison", "underdog_probability_edge"], message: "Underdog edge must equal model underdog probability minus market underdog probability." });
    }
    if (report.draw_intelligence.probability !== null && Math.abs(report.draw_intelligence.probability - model.draw) > 1e-6) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["draw_intelligence", "probability"], message: "Draw probability must match the model 1X2 distribution." });
    }
    if (report.upset_intelligence.underdog_win_probability !== null && expectedUnderdog !== null &&
        Math.abs(report.upset_intelligence.underdog_win_probability - model[expectedUnderdog]) > 1e-6) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["upset_intelligence", "underdog_win_probability"], message: "Underdog probability must match the model 1X2 distribution for the market underdog." });
    }
  }

  if (report.match_research) {
    if (report.match_research.fixture_id !== report.fixture_id) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["match_research", "fixture_id"], message: "Match research fixture must match the enclosing report fixture." });
    }
    if (Date.parse(report.match_research.generated_at) > Date.parse(report.published_at)) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["match_research", "generated_at"], message: "Match research cannot be generated after report publication." });
    }
    for (const argument of report.match_research.arguments) {
      for (const evidenceId of argument.evidence_ids) {
        if (!evidenceIds.has(evidenceId)) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["match_research", "arguments"], message: `Match argument ${argument.code} references evidence ${evidenceId} absent from the published report.` });
        }
      }
    }
  }

  const qualityReady = report.data_quality.completeness !== null &&
    report.data_quality.completeness >= 0.8 &&
    report.data_quality.freshness !== null &&
    report.data_quality.freshness <= 86_400 &&
    report.data_quality.missing_fields.length === 0;

  for (const [name, intelligence] of [
    ["draw_intelligence", report.draw_intelligence],
    ["upset_intelligence", report.upset_intelligence],
  ] as const) {
    const hasConfirmedFinding = intelligence.verdict === "confirmed" ||
      (name === "draw_intelligence" && intelligence.verdict === "dual_threat" &&
        report.validation.calibration_status === "validated");
    if (intelligence.verdict !== "unresolved") {
      const probabilityValue = name === "draw_intelligence"
        ? report.draw_intelligence.probability
        : report.upset_intelligence.underdog_win_probability;
      if (probabilityValue === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [name], message: "A classified finding requires a model probability." });
      }
    }
    if (hasConfirmedFinding) {
      if (report.validation.calibration_status !== "validated") {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [name, "verdict"], message: "A confirmed verdict requires a validated model." });
      }
      if (!qualityReady || intelligence.evidence.length < 2) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [name, "verdict"], message: "A confirmed verdict requires complete, fresh data and at least two evidence records." });
      }
    }
  }

  if (report.draw_intelligence.verdict === "dual_threat" &&
      report.upset_intelligence.verdict !== "threat" &&
      report.upset_intelligence.verdict !== "confirmed") {
    ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["draw_intelligence", "verdict"], message: "A dual-threat draw verdict requires a simultaneous upset threat." });
  }
});

export type SlaeEvidence = z.infer<typeof EvidenceSchema>;
export type SlaeReport = z.infer<typeof SlaeReportSchema>;
export type DrawTrapClass = z.infer<typeof DrawTrapClassSchema>;
export type UpsetClass = z.infer<typeof UpsetClassSchema>;
export type ResearchVerdict = z.infer<typeof ResearchVerdictSchema>;
export type SlaeMatchResearch = z.infer<typeof MatchResearchSchema>;

export function parseSlaeReport(input: unknown): SlaeReport {
  return SlaeReportSchema.parse(input);
}

export function safeParseSlaeReport(input: unknown) {
  return SlaeReportSchema.safeParse(input);
}
