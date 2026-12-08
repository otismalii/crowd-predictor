# SUPER LOGIK ADVERSARIAL ENGINE (SLAE)

SLAE is an independent research engine for football draw-trap detection, major-upset investigation and adversarial loophole analysis.

## Isolation contract

- SLAE owns its research inputs, model versions, evidence records, report history and validation results.
- SLAE does not import, call, read from, write to or share mutable state with LOGIK v8.5.
- SLAE does not accept LOGIK selections as ground truth or reverse them mechanically.
- SUPER LOGIK may consume published reports through the read-only `PublishedReportReader` interface.
- The consumer interface has no create, update or delete methods.
- A production deployment must use a separately provisioned database and credentials. The existing Betwise/Supabase project is not an approved SLAE persistence target.
- This package currently contains the validated report contract, evidence-gated detection primitives and read-only consumer interface. It does not claim to include a live data provider, persistent report store, deployed API, trained model or calibrated predictions.

## Report contract

The initial report fields remain compatible with the supplied contract:

- `engine`, `engine_version`, `report_id`, `fixture_id`, `published_at`, `research_status`
- `data_quality`
- `draw_intelligence`
- `upset_intelligence`
- Optional `probability_comparison` with model and market 1X2 distributions, derived favourite/underdog labels and mathematically checked probability edges
- `adversarial_findings`
- `model_uncertainty`
- `simulation_metadata`
- `validation`
- `limitations`

Hardening rules:

1. Unknown properties are rejected.
2. Probabilities and completeness must be within [0, 1].
3. Freshness is the age, in seconds, of the stalest critical input.
4. Evidence must have stable IDs, source provenance, observation timestamps, direction and relevance.
5. Adversarial findings may reference only evidence included in the report.
6. A `confirmed` draw or upset verdict requires a validated model, at least 80% data completeness, no missing fields, critical inputs no older than 24 hours and at least two evidence records.
7. Unvalidated models may emit `threat`, never `confirmed`.
8. Missing or stale evidence yields `unresolved`, not a fabricated negative finding.

## Detection semantics

The default detector thresholds are research heuristics, not calibrated probabilities:

- Draw candidate: model draw probability at least 0.28, at least 0.04 above the market baseline, and a market favourite whose model win probability is lower than the market baseline.
- Major-upset candidate: the market underdog has model win probability at least 0.18 and at least 0.08 above the market baseline.
- Both detectors require minimum evidence and data-quality gates.
- A candidate from an unvalidated model is reported as `threat`. It is not a confirmed trap or upset.

Thresholds must be frozen per model version, backtested chronologically and calibrated out of sample before production use.

## Run checks

From the repository root:

```sh
npm run test -- --run
npx tsc --noEmit -p services/slae/tsconfig.json
```

## Not implemented yet

- Independent fixture/results/odds ingestion adapters.
- Independent PostgreSQL provisioning and migrations.
- Append-only report publication service and report signing.
- Read-only authenticated HTTP API.
- Historical draw/upset backtest datasets and calibration.
- Production monitoring, source freshness SLAs and operational runbooks.

These are explicit deployment gates, not implied capabilities.
