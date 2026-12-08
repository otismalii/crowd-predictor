import { z } from "zod";

export const SLAE_ENGINE = "SUPER_LOGIK_ADVERSARIAL_ENGINE" as const;
export const SLAE_ENGINE_VERSION = "1.0.0" as const;

export const EvidenceDirectionSchema = z.enum(["supports", "contradicts", "context"]);
export const EvidenceSchema = z.object({
  evidence_id: z.string().min(1).max(160),
  claim: z.string().min(3).max(2000),
  source: z.string().min(2).max(200),
  source_url: z.string().url().optional(),
  observed_at: z.string().datetime({ offset: true }),
  direction: EvidenceDirectionSchema,
  relevance: z.number().min(0).max(1),
}).strict();

export const DrawTrapClassSchema = z.enum(["D1", "D2", "D3", "D4", "D5", "D6"]);
export const UpsetClassSchema = z.enum(["U1", "U2", "U3", "U4", "U5", "U6", "U7"]);
export const ResearchVerdictSchema = z.enum([
  "unresolved",
  "false_alarm",
  "threat",
  "confirmed",
  "dual_threat",
]);
export const ResearchStatusSchema = z.enum(["queued", "researching", "completed", "partial", "failed"]);
export const CalibrationStatusSchema = z.enum(["unvalidated", "in_progress", "validated", "rejected"]);

const probability = z.number().min(0).max(1);

export const DataQualitySchema = z.object({
  completeness: probability.nullable(),
  // Age in seconds of the stalest critical input used by this report.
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

export const AdversarialFindingSchema = z.object({
  finding_id: z.string().min(1).max(160),
  code: z.string().regex(/^[A-Z][A-Z0-9_]{2,79}$/),
  severity: z.enum(["info", "low", "medium", "high", "critical"]),
  title: z.string().min(3).max(200),
  description: z.string().min(3).max(3000),
  evidence_ids: z.array(z.string().min(1)).max(100),
  status: z.enum(["open", "substantiated", "refuted", "unresolved"]),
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
  adversarial_findings: z.array(AdversarialFindingSchema).max(250),
  model_uncertainty: probability.nullable(),
  simulation_metadata: SimulationMetadataSchema,
  validation: ValidationSchema,
  limitations: z.array(z.string().min(1).max(2000)).max(100),
}).strict().superRefine((report, ctx) => {
  const allEvidence = [
    ...report.draw_intelligence.evidence,
    ...report.upset_intelligence.evidence,
  ];
  const evidenceIds = new Set(allEvidence.map((item) => item.evidence_id));

  for (const finding of report.adversarial_findings) {
    for (const evidenceId of finding.evidence_ids) {
      if (!evidenceIds.has(evidenceId)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["adversarial_findings"],
          message: `Finding ${finding.finding_id} references missing evidence ${evidenceId}.`,
        });
      }
    }
  }

  const qualityReady =
    report.data_quality.completeness !== null &&
    report.data_quality.completeness >= 0.8 &&
    report.data_quality.freshness !== null &&
    report.data_quality.freshness <= 86_400 &&
    report.data_quality.missing_fields.length === 0;

  for (const [name, intelligence] of [
    ["draw_intelligence", report.draw_intelligence],
    ["upset_intelligence", report.upset_intelligence],
  ] as const) {
    if (intelligence.verdict === "confirmed") {
      if (report.validation.calibration_status !== "validated") {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [name, "verdict"],
          message: "A confirmed verdict requires a validated model.",
        });
      }
      if (!qualityReady || intelligence.evidence.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: [name, "verdict"],
          message: "A confirmed verdict requires complete, fresh data and at least two evidence records.",
        });
      }
    }
  }

  if (report.research_status === "completed" && report.published_at.length === 0) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["published_at"],
      message: "Completed reports require a publication timestamp.",
    });
  }
});

export type SlaeEvidence = z.infer<typeof EvidenceSchema>;
export type SlaeReport = z.infer<typeof SlaeReportSchema>;
export type DrawTrapClass = z.infer<typeof DrawTrapClassSchema>;
export type UpsetClass = z.infer<typeof UpsetClassSchema>;
export type ResearchVerdict = z.infer<typeof ResearchVerdictSchema>;

export function parseSlaeReport(input: unknown): SlaeReport {
  return SlaeReportSchema.parse(input);
}

export function safeParseSlaeReport(input: unknown) {
  return SlaeReportSchema.safeParse(input);
}
