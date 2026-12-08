# SUPER LOGIK ADVERSARIAL ENGINE (SLAE)

**Architecture version:** 1.0.0  
**Status:** Initial code-backed contract and detector primitives; research service not deployed.  
**Repository:** `otismalii/crowd-predictor`

## Mandate

Independently investigate football draw traps, major underdog upsets and weaknesses in conventional predictions. SLAE challenges hypotheses; it does not mechanically invert LOGIK v8.5.

## Trust and isolation boundaries

| System | Owns | Must not |
|---|---|---|
| LOGIK v8.5 | Primary match and market research | Read SLAE internal research state |
| SLAE | Independent inputs, evidence, models, reports and validation | Read/write LOGIK data or configuration |
| SUPER LOGIK | Final adjudication and user-facing decisions | Modify SLAE historical reports |

SLAE is a separate service and data plane. Sharing the same repository is source-code co-location only; it is not permission to share runtime credentials, databases, model state or private inputs. Production persistence must be a separately provisioned database with separate credentials. Do not point SLAE at the current Betwise/Supabase project.

The only approved cross-system capability is SUPER LOGIK retrieving published reports via a read-only interface. There is no write-back path, shared mutable state, model-parameter transfer or direct LOGIK v8.5 integration.

## Research divisions

1. **Draw Trap Intelligence:** favourite draw exposure, defensive deadlock, competitive equilibrium, late-game draw exposure, draw mispricing and false draw detection.
2. **Major Upset Intelligence:** favourite overvaluation, underdog form reversal, tactical exploitation, contextual disruption, statistical mismatch, market mispricing and upset scenario testing.
3. **Adversarial Loophole Analysis:** reputation, recency, home-advantage, favourite, market-anchoring, missing-data, statistical-contradiction, narrative and overconfidence checks.
4. **Simulation and Stress Testing:** scoreline distributions, scenario simulation, sensitivity analysis and model uncertainty.
5. **Evidence and Research Governance:** provenance, freshness, versioning, reproducibility, missing data and immutable report history.

## Code-backed capabilities

- Strict runtime validation for the supplied JSON report contract.
- Evidence provenance, future-data-leakage and cross-reference validation.
- Model-versus-market probability consistency checks and validated report builder.
- Evidence-gated draw-trap and upset candidate detection.
- Probability-distribution validation.
- Read-only report-consumer interface for SUPER LOGIK.
- Strict TypeScript configuration for the isolated SLAE package.

## Detector semantics

Default thresholds are unvalidated research heuristics. Draw candidates require an elevated model draw probability, positive edge against an independently sourced market baseline, a market favourite, and adequate evidence. Upset candidates require a non-trivial underdog probability and positive edge against the market baseline.

Insufficient evidence, stale inputs or missing required fields result in `unresolved`. A candidate from an unvalidated model is `threat`; only an independently validated model with complete, fresh evidence may emit `confirmed`.

These rules are screening gates, not proof that a match is a trap or that an upset will occur.

## Report publication contract

The report shape is defined in `services/slae/src/contracts.ts`. Published reports are immutable and versioned. SUPER LOGIK is a read-only consumer. The current code provides the consumer interface only; a separate persistence/API deployment is still required.

## Validation gates

1. Contract tests: malformed values, unknown keys, evidence references and confirmation requirements.
2. Detector tests: probability normalization, market edge, favourite/underdog identification and insufficient evidence.
3. Historical validation: chronological train/validation/test split, no post-kickoff leakage, source timestamp checks and competition-stratified results.
4. Calibration: Brier score, log loss, reliability curves, precision, recall, false-positive rate and alert coverage.
5. Isolation: verify no SLAE database credentials, tables, functions or runtime dependencies are shared with LOGIK v8.5.
6. Operational readiness: independent source adapters, database, API authentication, append-only publication, monitoring and recovery runbooks.

No model is described as calibrated, profitable or production-ready until the out-of-sample validation gates pass.
