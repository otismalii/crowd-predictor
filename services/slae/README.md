# SUPER LOGIK ADVERSARIAL ENGINE (SLAE)

SLAE is an independent research engine for football draw-trap detection, major-upset investigation and adversarial loophole analysis.

## Isolation contract

- SLAE owns its research inputs, model versions, evidence records, report history and validation results.
- SLAE does not import, call, read from, write to or share mutable state with LOGIK v8.5.
- SLAE does not accept LOGIK selections as ground truth or reverse them mechanically.
- SUPER LOGIK may consume published reports through the read-only `PublishedReportReader` interface.
- The consumer interface has no create, update or delete methods.
- A production deployment must use a separately provisioned database and credentials. The existing Betwise/Supabase project is not an approved SLAE persistence target.
- This branch contains deterministic, evidence-backed research functions and a versioned report contract. It does not contain live provider ingestion, production persistence, a deployed API, trained predictive models or calibrated probabilities.

## Research pipeline

`assessMatchResearch` composes five independent analytical areas:

1. **League intelligence:** season/competition-specific scoring, draw and away-win environment; current-season home/away splits; venue-specific team performance and opponent-adjusted form.
2. **Player intelligence:** role-adjusted per-90 contribution ranked against p10/p50/p90 peer distributions for the same competition, season and role, with minutes/sample sufficiency, expected minutes and availability adjustments. Missing or undersized league-role benchmarks are surfaced rather than replaced with cross-league assumptions.
3. **Tactical matchup intelligence:** explicit strength-versus-weakness interactions: transition threat versus high-line vulnerability, press resistance versus pressing vulnerability, wide attack versus wide-defence vulnerability, set pieces versus set-piece defence, and low-block penetration.
4. **Head-to-head intelligence:** only pre-kickoff meetings; maximum ten most recent; recency decay, competition relevance, manager continuity and core-squad continuity reduce stale-history influence.
5. **Match pathway reasoning:** emits separately labelled draw-threat, away-upset-threat and home-favourite-fragility research indices plus human-readable evidence arguments.

The indices are heuristic research scores, **not match probabilities**. They do not replace a separately validated 1X2 probability model. Thresholds and role-normalisation ranges require league-stratified historical calibration before any production use.

## Evidence and leakage controls

- Each metric carries sample size and evidence IDs.
- Source records carry source identity, URL, observation time, data-through time and confidence.
- Research refuses to classify when source evidence is future-dated relative to kickoff, or when team/league competition or season identifiers conflict.
- H2H matches after kickoff are excluded.
- Small samples and missing metrics are returned as limitations, not silently imputed.
- Published match-research arguments must reference evidence included in the enclosing SLAE report.
- A report cannot claim confirmed draw/upset status without validated model calibration and the existing completeness/freshness gates.

## Existing detector semantics

The probability-based DTI/MUI screening thresholds remain research heuristics, not calibrated probabilities:

- Draw candidate: model draw probability at least 0.28, at least 0.04 above the market baseline, and a market favourite whose model win probability is lower than the market baseline.
- Major-upset candidate: the market underdog has model win probability at least 0.18 and at least 0.08 above the market baseline.
- Missing/stale evidence yields `unresolved`; unvalidated models may emit `threat`, never `confirmed`.

## Report contract

The original report contract remains compatible. Optional `match_research` now carries the league/player/tactical/H2H evidence argument and the four non-probability research indices. The published report remains versioned and immutable. SUPER LOGIK remains a read-only consumer.

## Run checks

```sh
npm run test -- --run
npx tsc --noEmit -p services/slae/tsconfig.json
```

## Not implemented / not claimed

- Live provider adapters or guaranteed coverage across leagues.
- Independent PostgreSQL provisioning, migrations or append-only production persistence.
- Authenticated report API deployment.
- Historical league/player/tactical/H2H training datasets and out-of-sample calibration.
- Production monitoring, source SLAs, data licensing validation or operational runbooks.

These remain explicit gates. No model is described as calibrated, profitable or production-ready until chronological out-of-sample validation passes.
