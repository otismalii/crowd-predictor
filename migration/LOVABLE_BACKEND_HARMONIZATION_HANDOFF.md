# Lovable handoff — Super LOGIK / Betwise backend harmonisation

**Status:** Prepared handoff; execution is gated on frontend completion and explicit handoff approval.  
**Repository:** `otismalii/crowd-predictor`  
**Working branch:** `feat/betwise-phases-4-6`  
**Supabase project:** `nshxgolruvisdzptcxew` (production project — read-only unless separately authorised)  
**Product:** Betwise customer-facing football intelligence companion; Super LOGIK advisory prediction engine.

---

## 1. Instruction to Lovable

When the frontend cleanup has been completed, reviewed, and explicitly declared ready for backend harmonisation, take ownership of the backend harmonisation work described in this document.

Do not begin implementation merely because this file exists. First verify that the frontend acceptance gate in Section 3 has been signed off. If it has not, stop and report the remaining frontend blockers.

Your first action after the gate is met is a **read-only audit** of the current repository, Lovable project configuration, deployed Supabase state, migration history, Edge Functions, and frontend service contracts. Produce an evidence-backed implementation plan before changing anything.

Work incrementally. Preserve existing data and user-facing behaviour unless a reviewed contract explicitly changes it. Do not perform a big-bang rewrite.

## 2. Product and domain boundaries

Treat these as hard constraints:

1. **Betwise is not a bookmaker.** It is a football intelligence and fan companion.
2. **Super LOGIK is an advisory prediction and evaluation engine.** Predictions are forecasts, not results or guarantees.
3. Users place any real wagers independently with external operators. Do not build internal real-money wagering, deposits, withdrawals, settlement, or bookmaker functionality into Super LOGIK.
4. **LOGIK Arena is virtual-only.** Its selections, scoring, rankings, and competitions must not connect to real-money wallets, payment ledgers, deposits, withdrawals, or cash-out paths.
5. Preserve the legacy Pagaza `markets` and `market_outcomes` data as historical crowd-consensus evidence for disagreement analysis, benchmarking, and backtesting. Do not delete, truncate, overwrite, or silently repurpose it.
6. Preserve wallet, transaction, ledger, bet, settlement, refund, deposit, withdrawal, payment, casino/crash, and audit records. These are outside the scope of routine harmonisation.
7. Monetisation is a core product capability: plans, subscriptions, entitlements, follows, personalised feeds, and alerts must be modelled with server-authoritative access control and verified payment state.
8. All football facts and intelligence must carry provenance, source attribution, timestamps, and an explicit state such as confirmed, rumour, stale, or unknown where applicable. Never manufacture odds, scores, news, player availability, model accuracy, or provider coverage.

## 3. Frontend completion gate — do not bypass

Backend harmonisation starts only after the frontend cleanup has been reviewed and accepted.

The frontend owner must confirm:

- App shell, route structure, primary navigation, responsive layout, and shared design tokens are stable.
- Core user journeys and route ownership are documented.
- Each page has defined loading, empty, error, stale, and unavailable states.
- Frontend service calls and expected request/response shapes are inventoried.
- No page relies on fabricated fixture, odds, prediction, news, subscription, or performance data.
- Missing scores remain unknown; a genuine 0–0 remains a valid score.
- Saved predictions, external wager records, and virtual Arena selections are clearly distinct.
- Desktop and mobile browser QA has been completed for the core journeys.
- Existing tests and CI pass, or remaining failures are explicitly documented and accepted.

If any condition is unmet, return a blocker report. Do not use backend changes to conceal unfinished frontend work.

## 4. Known baseline — verify again before relying on it

The following observations were recorded during a read-only audit on 29 December 2026. They are starting evidence, not permission to assume the live state is unchanged.

### Supabase project

- Project ID: `nshxgolruvisdzptcxew`
- Project display name: `pagaza`
- Region: `eu-west-1`
- PostgreSQL: `17.6.1.063`
- Production project was reported `ACTIVE_HEALTHY`.
- The existing development branch was reported `MIGRATIONS_FAILED`; do not reset, repair, or rebase it blindly.
- A fresh isolated development branch requires a cost quote and explicit approval before creation if billable.

### Fixture and legacy data

- `matches`: 3,513 rows.
- `platform_matches`: 3,513 rows.
- All 3,513 `platform_matches.legacy_match_id` values resolved to a legacy `matches.id`; all legacy rows were represented.
- 898 status disagreements existed between the two tables. No kickoff or score disagreements were observed in that audit.
- 1,101 `platform_matches` rows had no `season_id`.
- 2,727 rows were marked finished; 2,726 had both scores.
- The two tables must not be consolidated or bulk-synchronised until status authority and every consumer are understood.

### Historical crowd data

- `markets`: 1,536 rows.
- `market_outcomes`: 3,818 rows.
- 1,492 markets had both legacy and platform match references, and those references resolved to the same fixture.
- 44 markets had neither match reference. Preserve them without forced linking.

### Migration and prediction-function drift

- The inspected applied migration ledger ended at `20261205210035`.
- Repository migration files dated 4 December and 24 December 2026 were not represented by matching applied versions in that ledger.
- The live public schema was missing the following objects at audit time:
  - `super_logik_models`
  - `super_logik_evidence_snapshots`
  - `super_logik_predictions`
  - `super_logik_prediction_outcomes`
  - `super_logik_prediction_feedback`
  - `subscription_plans`
  - `user_subscriptions`
  - `external_wager_records`
- `super-logik-predict` was deployed as version 3 with JWT verification enabled, but depended on prediction tables absent from the inspected schema. It was not invoked during the audit.
- Deployed and branch versions of `super-logik-predict` differed in Poisson calculation implementation and handling of unique-violation idempotency races.
- Treat deployed function artifacts as separate from repository source until their exact versions are reconciled.

### Security findings requiring review

- `public.fn_admin_claim_withdrawal` was found to be SECURITY DEFINER, executable by `anon` and `authenticated`, and accepting a caller-supplied admin ID without validating caller identity/role inside the function. Trace all callers and test a least-privilege remediation in staging.
- `public.get_guest_session` was found to be SECURITY DEFINER and executable by `anon`; it returned guest-session attributes based on a caller-supplied guest ID. Trace guest ID generation, entropy, exposure, expiry, and all consumers before changing its contract.
- `public.match_vote_tally` exposed aggregate vote counts. Confirm this is intended public behaviour and ensure no personal data is exposed.
- Review RLS policy warnings individually. Do not bulk-rewrite policies without consumer mapping and regression tests.
- Leaked-password protection was reported disabled; document current configuration and recommend a safe remediation path.

Re-run all checks against the current target environment before implementation. Report any differences from this baseline.

## 5. Required work sequence

### Stage A — Read-only discovery and canonical-state map

1. Inspect the full repository, current frontend API/service usage, Supabase migrations, generated types, Edge Functions, scheduled jobs, triggers, views, RPCs, policies, grants, and database objects.
2. Inspect live Supabase schema, migration ledger, deployed Edge Function versions/configuration, indexes, constraints, foreign keys, and RLS state using read-only operations.
3. Build an object-by-object matrix with:
   - canonical owner and purpose;
   - repository definition and migration origin;
   - live production presence/state;
   - development/staging presence/state;
   - frontend/backend consumers;
   - foreign-key dependencies;
   - data volume and preservation requirements;
   - security posture;
   - proposed action and rollback strategy.
4. Classify each migration/object as **absent**, **fully applied**, **partially applied**, **manually satisfied**, **conflicting**, or **unknown**.
5. Map every frontend service contract to its database/RPC/Edge Function dependency.
6. Identify all unknowns. Do not infer missing facts.

**Deliverable:** read-only audit report, drift matrix, dependency graph, risk register, and proposed migration sequence.

### Stage B — Canonical contracts and compatibility

Define and document contracts before altering schema:

- Fixture identity, provider mappings, team and competition identity.
- Match lifecycle/status authority and transitions.
- Season nullability and score completeness.
- Source/provenance, ingestion timestamps, freshness, and confidence.
- News, transfers, injuries, suspensions, lineups, and player availability.
- Model registry, immutable evidence snapshots, forecast versions, outcomes, and evaluation.
- Follows, notification preferences, feeds, and alert delivery.
- Plans, subscription state, payment verification, and entitlements.
- Virtual Arena selections, competition membership, deterministic scoring, and rankings.
- External wager tracking, if retained, strictly separated from internal financial ledgers.

Use additive, backward-compatible contracts where feasible. Do not silently change API response shapes used by the now-accepted frontend.

**Deliverable:** reviewed schema/API contract, compatibility matrix, and versioning plan.

### Stage C — Isolated migration workspace

1. Do not use the failed existing development branch as a migration target until its failure is understood.
2. Obtain a cost quote for a fresh isolated Supabase development branch. Do not create billable compute without approval.
3. Use a local disposable database or approved isolated branch to test migrations.
4. Build a clean, forward-only migration chain that reconciles the live ledger and repository files. Do not edit historical migration files that may already have been applied elsewhere; add corrective migrations.
5. Make migrations deterministic, idempotent where appropriate, and safe to replay on a clean database.
6. Include preconditions, postconditions, row-count checks, constraints, indexes, grants, RLS, and rollback/forward-recovery notes.
7. Never use destructive reset or `db reset` against production.

**Deliverable:** ordered migration set and clean replay evidence on an isolated environment.

### Stage D — Backend harmonisation

Implement only after Stages A–C are reviewed:

- Reconcile canonical fixture reads and writes without dropping the legacy table.
- Resolve status authority using provider/source evidence; do not bulk-copy statuses to silence the 898 known disagreements.
- Retain nullable `season_id` where source evidence is absent.
- Model score completeness independently of match status.
- Preserve historical crowd markets/outcomes and provide safe read paths for analysis.
- Reconcile prediction tables and Edge Functions; ensure immutable forecast/evidence history and deterministic outcome scoring.
- Make ingestion and scheduled jobs idempotent, observable, rate-limited, and resilient to provider failures.
- Enforce server-side subscription/entitlement checks and payment verification.
- Keep Arena virtual-only and isolated from financial ledgers.
- Update generated Supabase types from the verified target schema.
- Align frontend service adapters to the approved contracts without regressing accepted UI behaviour.

### Stage E — Security, testing, and release readiness

Required test suites:

- Clean migration replay and migration drift checks.
- Foreign-key integrity, orphan detection, duplicate detection, row-count reconciliation, and before/after preservation checks.
- RLS tests for anon, authenticated, user-owned, admin, and service-role contexts.
- RPC grants and SECURITY DEFINER search-path/authorization tests.
- Guest-session access-control and token-entropy tests.
- Edge Function JWT, authorization, schema-contract, idempotency, retry, and concurrency tests.
- Provider ingestion fixtures and stale/unknown/rumour handling.
- Subscription payment verification and entitlement revocation tests.
- Explicit proof that LOGIK Arena cannot mutate wallets or financial ledgers.
- Frontend regression, desktop/mobile browser QA, accessibility, and performance tests.

**Deliverable:** test evidence, migration report, security review, operational runbook, monitoring/alerting plan, and release checklist.

## 6. Hard prohibitions

Unless the user gives a separate, explicit, action-specific approval, do not:

- Apply DDL or DML to production.
- Apply migrations to production.
- Deploy, replace, or invoke privileged production Edge Functions.
- Delete, truncate, overwrite, or bulk-transform historical data.
- Reset, repair, or rebase the failed Supabase development branch.
- Create billable Supabase compute or other paid infrastructure.
- Modify wallets, balances, ledgers, deposits, withdrawals, payments, bets, settlements, refunds, or financial audit records.
- Change production secrets, authentication settings, provider credentials, or billing configuration.
- Merge the refactor PR or deploy the frontend.
- Claim a migration, security fix, or runtime path is verified without test evidence.

A general instruction to harmonise the backend is not blanket approval for production operations.

## 7. Required output format

Before implementation, return:

1. Current-state summary and date/time of inspection.
2. Evidence table separating observed facts, repository definitions, assumptions, proposals, and unknowns.
3. Database object and migration drift matrix.
4. Frontend service-to-backend dependency map.
5. Security findings ranked by severity and exploitability evidence.
6. Data-preservation and reconciliation plan.
7. Proposed migration order with dependencies.
8. Staging/test strategy and cost implications.
9. Exact operations requiring further approval.
10. Acceptance criteria and rollback/forward-recovery plan.

After each implementation stage, report files changed, migrations added, tests executed and results, environment used, remaining risks, and whether any external state was changed.

## 8. Completion criteria

Backend harmonisation is complete only when:

- The schema and migration ledger are reconciled and replayable in an isolated environment.
- All canonical entities and ownership rules are documented.
- All frontend service contracts map to tested backend endpoints.
- RLS, grants, RPCs, Edge Functions, and secrets follow least privilege.
- Historical and financial records are preserved and reconciled.
- Prediction/evaluation and Arena behaviour are deterministic and tested.
- Ingestion is idempotent and source-attributed.
- Generated types match the verified schema.
- Desktop/mobile frontend regression tests pass against the harmonised backend.
- Operational, monitoring, backup/recovery, and incident runbooks exist.
- All remaining production actions have explicit approvals.

**Do not claim completion based on a successful build alone.**
