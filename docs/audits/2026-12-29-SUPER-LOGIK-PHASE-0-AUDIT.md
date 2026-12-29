# Super LOGIK full-stack refactor — Phase 0 adversarial audit

**Audit date:** 29 December 2026  
**Repository:** otismalii/crowd-predictor  
**Production Supabase project:** nshxgolruvisdzptcxew (Pagaza, eu-west-1, PostgreSQL 17.6.1)  
**Repository base:** main at 53bba53c0bd37d742743cc82a0d6c0e9ed706135  
**Implementation branch:** feat/betwise-phases-4-6  
**Audit mode:** read-only against Supabase; no database, deployment, or financial mutation performed.

## 1. Verdict

The application is not ready for a database-backed Super Logik release. The live Supabase project itself reports ACTIVE_HEALTHY; this is not evidence of a production outage. The blocking issue is a verified divergence between repository migrations and the live schema: the repository contains Super Logik model, evidence, prediction, subscription, feedback, and wagering-retirement migrations that are not recorded as applied in the inspected database. The deployed prediction function depends on tables absent from that database.

A full-stack refactor is justified, but it must be incremental and migration-led. Do not replace the React/Vite or Supabase stack without evidence that the current stack is the bottleneck. Preserve legacy market/outcome and financial history.

## 2. Evidence inventory and freshness

### Repository
- Current main commit: 53bba53c0bd37d742743cc82a0d6c0e9ed706135.
- Existing open PR #8: feat/betwise-phases-4-6, head 5a500aa58e5fa5d7c9d217b25cf5de9770936315.
- PR #8 includes draft portability, PWA hardening, generated types, and CI checks. Its head had a successful GitHub Actions run before this audit commit; the new commit must run CI again.
- Repository contains Supabase migrations dated 4 December 2026 and 24 December 2026, including:
  - 20261204090000_super_logik_and_subscriptions.sql
  - 20261204090001_super_logik_performance_rpc.sql
  - 20261204090002_seed_subscription_tiers_and_entitlements.sql
  - 20261204090003_external_wager_tracking.sql
  - 20261204090004_super_logik_prediction_dedup.sql
  - 20261224120000_super_logik_prediction_feedback.sql
  - 20261224123000_retire_internal_wager_entrypoints.sql
- Existing Phase 0–3 harmonisation and rebuild PRD documents are present on main.

### Supabase
- Project status: ACTIVE_HEALTHY.
- Database engine: PostgreSQL 17.6.1.063.
- The only listed development branch is named main and reports MIGRATIONS_FAILED; its preview project status reports ACTIVE_HEALTHY. Do not treat this branch status as the production project status, and do not reset/rebase it without a separate recovery plan.
- Applied migration history ends at 20261205210035. The checked repository migrations dated 4 December and 24 December are not present in the live migration history.
- Live public table counts:
  - matches: 3,513
  - platform_matches: 3,513
  - markets: 1,536
  - market_outcomes: 3,818
  - match_odds: 44,880
- The inspected public schema does not contain:
  - super_logik_models
  - super_logik_evidence_snapshots
  - super_logik_predictions
  - super_logik_prediction_outcomes
  - super_logik_prediction_feedback
  - subscription_plans
  - user_subscriptions
  - external_wager_records
- Deployed Edge Function inventory includes super-logik-predict version 3 with JWT verification enabled. super-logik-score is present in the repository but was not present in the deployed function inventory.

### Evidence limitations
- The prediction Edge Function was not invoked. Runtime failure is therefore not claimed as directly observed; the missing database dependencies are directly verified.
- This audit did not perform authenticated end-to-end browser testing, mobile device testing, provider credential validation, or payment callback testing.
- Equal row counts in matches and platform_matches do not prove row-for-row identity or authoritative equivalence.

## 3. Canonical product boundaries

- Betwise is the customer-facing football intelligence companion.
- Super LOGIK is the advisory prediction and evaluation engine, not a bookmaker.
- Users place any real wagers independently with external bookmakers.
- LOGIK Arena is a virtual prediction competition only; no deposits, withdrawals, or real-money wagering.
- Pagaza markets and market_outcomes are retained as historical crowd-consensus evidence for disagreement analysis, benchmarking, and backtesting. They are not automatically deleted or repurposed as live wagering.
- Legacy wallets, transactions, ledger entries, bet slips, crash records, settlement, refunds, payment callbacks, and reconciliation remain isolated from the customer prediction experience and must be preserved for outstanding obligations and audit.

## 4. Findings

### P0-DB-01 — BLOCKER — Repository/database migration divergence
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED  
**Claim:** The live database migration history does not include the repository's Super Logik and later retirement migrations.  
**Evidence:** Live history ends at 20261205210035; repository includes migrations dated 20261204090000 through 20261204090004 and 20261224120000/20261224123000.  
**Invariant weakened:** A deployed application and its database schema must share a reproducible, ordered migration history.  
**Risk:** A deployment can reference missing tables, functions, constraints, or policies; applying the repository chain blindly may also collide with drift or partially applied objects.  
**Minimal action:** Reconcile every migration file against the live schema and migration history. Identify missing, partially applied, manually created, and conflicting objects. Establish a verified baseline before any forward migration.  
**Verification:** Replay the reconciled migration chain on an isolated Supabase development branch; compare schema fingerprints, constraints, policies, functions, and migration history.  
**Limitations:** The production project is ACTIVE_HEALTHY; the separate development branch is MIGRATIONS_FAILED.

### P0-DB-02 — CRITICAL — Prediction function depends on absent tables
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED (dependency mismatch); runtime outcome UNKNOWN  
**Claim:** The deployed super-logik-predict function queries and writes Super Logik tables that are absent from the inspected live public schema.  
**Evidence:** Function version 3 is deployed; its source references super_logik_models, super_logik_evidence_snapshots, and super_logik_predictions. Those tables are absent from the live schema inventory.  
**Risk:** Prediction generation cannot complete against the inspected schema unless the dependencies are supplied through another unobserved mechanism.  
**Minimal action:** Reconcile and apply the required schema in staging before enabling or invoking prediction generation. Verify function version and schema contract together.  
**Verification:** Authenticated admin invocation against staging, with successful model upsert, evidence snapshot creation, idempotent prediction writes, and explicit failure-path tests.

### P0-DATA-01 — MAJOR — Dual match entities require explicit authority reconciliation
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED  
**Claim:** Both matches and platform_matches exist with 3,513 rows each. The repository design identifies platform_matches as the canonical football fixture layer, while legacy relationships still connect the two models.  
**Risk:** Duplicate writes, conflicting status/score updates, stale references, and inconsistent joins if both are treated as independently authoritative.  
**Minimal action:** Build an ID-level crosswalk using platform_matches.legacy_match_id, inspect nulls/orphans/duplicates, map all foreign keys and consumers, and designate one canonical write path. Keep compatibility reads until reconciliation proves safe.  
**Verification:** 100% crosswalk accounting, referential integrity checks, duplicate detection, and provider reconciliation before any deprecation.

### P0-DATA-02 — MAJOR — Historical crowd data is valuable and must be retained
**Evidence class:** DIRECT-OBSERVATION + RECOMMENDATION  
**Implementation state:** VERIFIED  
**Claim:** markets and market_outcomes remain populated (1,536 and 3,818 rows respectively).  
**Risk:** Treating these tables as obsolete wagering-only schema would destroy useful historical consensus and model-comparison evidence.  
**Minimal action:** Preserve raw records and audit history. Build read-only analytical projections for crowd consensus, disagreement, market movement, and backtesting. Keep simulated Arena selections in a separate domain from historical markets and all real-money records.  
**Verification:** Row-count and hash reconciliation, provenance checks, and reproducible analytical queries.

### P0-SEC-01 — CRITICAL — Anonymous execution of administrative withdrawal claim RPC
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED  
**Claim:** public.fn_admin_claim_withdrawal is SECURITY DEFINER, has search_path set to public, and is executable by anon and authenticated. Its body accepts a caller-supplied p_admin_id and updates withdrawal_requests.reviewer_id without checking auth.uid() or an admin role.  
**Risk:** An unauthenticated caller who knows a request ID can attempt to claim a pending/approved withdrawal and set an arbitrary reviewer identity, potentially disrupting or spoofing the administrative workflow. The existing admin-finance-actions Edge Function performs its own admin check and calls the RPC using service_role, so direct client execution is not required by that path.  
**Minimal action:** In a reviewed migration, revoke EXECUTE from PUBLIC, anon, and authenticated; retain service_role execution for the already-authorised server-side Edge Function. Confirm no other legitimate direct caller exists.  
**Verification:** anon/authenticated RPC calls fail; the authenticated admin Edge Function continues to claim and process a test withdrawal in staging; non-admin invocation is rejected before the RPC call.  
**Production action:** Do not apply this change to production until staging tests and a release-specific approval are complete.

### P0-SEC-02 — MAJOR — Guest session lookup bypasses table RLS
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED  
**Claim:** public.get_guest_session is SECURITY DEFINER and executable by anon. It selects a guest_sessions row solely by caller-supplied guest_id. The returned row includes device_fingerprint, credits, expiry, activity timestamps, and converted_user_id.  
**Risk:** Anyone who obtains or guesses a guest_id may retrieve guest-session attributes despite table RLS. Actual exploitability depends on guest_id entropy, exposure, and lifecycle controls, which were not verified.  
**Minimal action:** Trace every client/server consumer and the guest_id generation/transport. Prefer a server-mediated, scoped lookup or a high-entropy, short-lived capability; do not break the guest flow by blindly revoking the RPC.  
**Verification:** Cross-session access tests, identifier entropy review, expired-session tests, and proof that no fingerprint or account-linkage fields leak to unauthorised callers.

### P0-SEC-03 — NOTE — Public SECURITY DEFINER aggregate vote RPC
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED  
**Claim:** public.match_vote_tally is executable by anon and authenticated and returns aggregate home/draw/away vote counts for supplied match IDs. It does not return user identifiers.  
**Risk:** It bypasses the table's owner-only RLS to expose aggregate vote totals. This may be intentional product behavior, but the public data contract is not documented in the inspected schema.  
**Minimal action:** Confirm that public aggregate vote counts are intended. If so, document the contract and harden the function's search_path; otherwise move aggregation behind an authorised service/API.  
**Verification:** Anonymous output contains only approved aggregate fields and cannot expose individual vote records.

### P0-SEC-04 — MAJOR — Leaked-password protection disabled
**Evidence class:** AUTHORITATIVE-SOURCE (Supabase issue scan)  
**Implementation state:** VERIFIED  
**Claim:** Supabase Auth reports leaked-password protection disabled.  
**Minimal action:** Enable after reviewing auth UX and operational implications.  
**Verification:** Auth configuration and compromised-password rejection tests.

### P0-SEC-05 — MINOR — RLS policy performance warnings
**Evidence class:** AUTHORITATIVE-SOURCE (Supabase issue scan)  
**Implementation state:** VERIFIED  
**Claim:** Supabase reports 83 RLS initialization-plan warnings.  
**Minimal action:** Review policy definitions individually; where safe, wrap stable auth lookups such as auth.uid() in scalar SELECTs. Do not bulk-rewrite policies without testing ownership, role, and tenant semantics.  
**Verification:** RLS regression tests and EXPLAIN/benchmark comparison.

### P0-UX-01 — CRITICAL — Unknown live scores are rendered as zero
**Evidence class:** DIRECT-OBSERVATION  
**Implementation state:** VERIFIED  
**Claim:** SuperLogikToday renders null home_score and away_score as 0 using nullish fallbacks.  
**Risk:** Missing score data is presented as a real 0–0 score, corrupting user interpretation and undermining data provenance.  
**Minimal action:** Render an explicit unknown marker for null scores while preserving genuine numeric zero.  
**Verification:** Tests distinguish null/null, partial-null, and real 0–0 values.

## 5. Canonical-state map (proposed, pending full reconciliation)

| Domain object | Current candidate authority | Current state | Required action |
|---|---|---|---|
| Fixtures/results | platform_matches | Populated; parallel matches table exists | Prove ID crosswalk and one write authority |
| Teams/competitions | teams / competitions | Populated registries | Reconcile provider IDs and aliases |
| Odds snapshots | match_odds / odds_history | match_odds populated | Separate external bookmaker prices from model-derived references |
| Crowd markets | markets / market_outcomes | Historical rows present | Preserve; read-only analytics |
| Model registry | super_logik_models | Absent from live schema | Reconcile migration chain |
| Evidence | super_logik_evidence_snapshots | Absent from live schema | Service-only storage and provenance tests |
| Predictions | super_logik_predictions | Absent from live schema | Immutable versioned publication contract |
| Outcomes | super_logik_prediction_outcomes | Absent from live schema | Deterministic scoring from verified results |
| User follows | user_favorite_teams and related tables | Existing but sparse | Consolidate into explicit user-follow domain |
| Subscription | subscription_plans / user_subscriptions | Absent from live schema | Payment-verified lifecycle and entitlements |
| Legacy finance | wallets, transactions, ledger and payment tables | Existing historical subsystem | Isolate; preserve and reconcile |

## 6. Required Phase 0–8 delivery sequence

### Phase 0 — Reality and integrity audit
- Reconcile repository, live database, deployed functions, migration history, data ownership, and current runtime behavior.
- Produce the canonical-state map, contradiction register, security findings, and migration dependency graph.
- Gate: no unresolved destructive or authority ambiguity.

### Phase 1 — Canonical contracts
- Define fixture/team/competition identities, provider mappings, temporal fields, provenance, model/evidence/prediction/outcome contracts, user follows, entitlements, and Arena virtual selections.
- Gate: schema/API contracts reviewed against existing consumers and historical data.

### Phase 2 — Supabase backend foundation
- Establish a clean local/staging migration chain.
- Reconcile drift; add forward-only migrations, RLS/grants, safe functions, provider ingestion, idempotent jobs, and Edge Function contracts.
- Generate database types from the verified staging schema.
- Gate: clean migration replay, RLS/role tests, idempotency tests, and provider contract tests.

### Phase 3 — Experience foundation
- Harmonise the app shell, route registry, navigation, tokens, page states, search, accessibility, and responsive behavior.
- Retain React 18/Vite/Supabase unless Phase 0 evidence justifies a replacement.
- Gate: shared navigation and component tests; no dead routes or fake data.

### Phase 4 — Core football journeys
- Home, fixtures, results, competitions, match centre, live centre, teams, players, and search.
- Gate: every displayed fact is canonical, sourced, timestamped where relevant, and explicit about unknown/stale states.

### Phase 5 — Intelligence and prediction
- News/transfers/injuries/suspensions/lineups, evidence, model registry, immutable forecasts, deterministic scoring, calibration, and performance.
- Gate: no forecast without sufficient evidence; no fabricated accuracy or bookmaker odds.

### Phase 6 — Personalisation and commercial
- Follow teams/players, feeds, alerts, preferences, My LOGIK, plans, subscriptions, and entitlements.
- Gate: payment verification is server-side and idempotent; no client-side entitlement grant.

### Phase 7 — LOGIK Arena
- Simulated user-vs-model competition with virtual selections and deterministic scoring.
- Keep Arena separate from wallets, deposits, withdrawals, and real-money betting.
- Gate: no financial ledger coupling or real-money entry path.

### Phase 8 — Full verification and release readiness
- Security/RLS/tenant tests, migration replay, data reconciliation, responsive/browser/device QA, performance, observability, backup/recovery, and operational runbooks.
- Gate: release checklist signed off; production deployment and production migrations require separate action-specific approval.

## 7. Supabase migration and execution rules

1. Do not reset or rebase the existing MIGRATIONS_FAILED development branch as a first response.
2. Create a fresh isolated development branch only after confirming its compute cost and target organisation.
3. Reconcile the current live schema before replaying any repository migration.
4. Never use production as the migration test environment.
5. Use forward-only, versioned migrations generated through the Supabase CLI workflow; review generated SQL before commit.
6. Test each migration against an isolated branch, then run advisors and database tests.
7. Preserve markets, market_outcomes, odds, predictions/evidence, wallets, transactions, ledger entries, payments, withdrawals, settlements, and audit records.
8. Do not drop, truncate, bulk rewrite, or reassign canonical IDs during this refactor without a separate backup, reconciliation, and approval plan.
9. Deploy Edge Functions only after their schema/API contract is verified in staging.
10. Production migration, Edge Function deployment, financial operations, and release remain separate approval gates.

## 8. Actions performed and not performed

**Performed**
- Inspected current repository main and PR #8.
- Inspected Supabase project status, table inventory, migration history, development branch status, Edge Function inventory, Supabase issues, selected function definitions, RLS policies, and relevant row counts.
- Identified the null-score rendering defect and included a focused correction with unit coverage in this branch.

**Not performed**
- No SQL DDL/DML or migration applied to Supabase.
- No development branch created, reset, rebased, or merged.
- No Edge Function deployed or invoked.
- No production deployment, payment, withdrawal, settlement, or financial mutation.
- No historical data deleted or modified.

## 9. Correction to an interim inspection note

A truncated tool excerpt initially appeared to show an undefined insert-error variable in the prediction function. The complete current branch file was re-read and uses insertError correctly. This is not a confirmed finding and no change is made for it.

## 10. Audit disposition

Phase 0 findings are recorded. Phase 0 is not fully closed until the fixture crosswalk, guest-session identifier lifecycle, complete migration dependency graph, and full authenticated/runtime test inventory are verified. Phases 1–8 remain gated by the acceptance criteria above.


## 11. Phase 0 evidence refresh — 29 December 2026 (supersedes earlier counts where stated)

A second read-only inspection was performed against the live project after the initial audit draft. These results refine, rather than erase, the findings above.

### 11.1 Fixture identity crosswalk — direct SQL verification

- `matches`: 3,513 rows.
- `platform_matches`: 3,513 rows.
- Every `platform_matches.legacy_match_id` is populated (3,513/3,513).
- Every legacy ID resolves to exactly one `matches.id` (0 missing/orphan mappings).
- Every `matches` row is referenced by a `platform_matches` row (0 unmapped legacy rows).
- No duplicate non-null `matches.external_match_id` values were found.
- The crosswalk is complete, but the records are not fully semantically aligned:
  - 2,497 rows have matching `finished` status.
  - 230 rows are `platform_matches=finished` while `matches=live`.
  - 179 rows are `platform_matches=postponed` while `matches=live`.
  - 489 rows are `platform_matches=postponed` while `matches=upcoming`.
  - 111 rows have matching `upcoming` status.
  - 7 rows have matching `postponed` status.
  - Total status mismatches: 898/3,513 (25.56%).
- No kickoff mismatches or score mismatches were found in the crosswalk.
- The 3,513 fixtures contain 264 repeated unordered team-pair combinations (538 rows in those combinations). This is not itself proof of duplicate fixtures: teams can meet repeatedly across seasons/competitions. Duplicate detection must include kickoff, competition, season, provider identity, and home/away orientation.

**Disposition:** `platform_matches` remains the proposed canonical fixture authority, but status reconciliation is a release blocker. Do not bulk-copy statuses between tables. First determine which system/provider owns each status transition and whether legacy rows are stale snapshots.

### 11.2 Match coverage profile — direct SQL verification

- `platform_matches` has 2,727 rows marked `finished`.
- 2,726 of those have both scores populated; one finished row has incomplete score data.
- 1,101/3,513 rows have `season_id IS NULL` (31.34%).
- Competition, home-team, and away-team IDs are populated for all 3,513 rows.
- These totals supersede the earlier 2,721 finished-scored cohort estimate in this document. The one-row score gap is explicit; do not silently treat it as a score of zero.

**Disposition:** Phase 1 contracts must model season as nullable and score completeness independently from match status. Backfill only from authoritative provider evidence, not inferred season labels.

### 11.3 Historical crowd data and references — direct SQL verification

- `markets`: 1,536 rows.
- `market_outcomes`: 3,818 rows.
- `positions`: 9 rows.
- `trades`: 9 rows.
- 1,492 markets have both `match_id` and `platform_match_id`; all 1,492 pairs resolve and point to the same fixture.
- 44 markets have neither match reference.
- No broken non-null legacy or platform match references were found.

**Disposition:** This is a verified clean cross-reference for the 1,492 linked markets. Preserve the 44 unlinked markets as valid historical records until their semantics are understood; do not force-link them.

### 11.4 Deployed-versus-repository prediction function drift

The deployed `super-logik-predict` version 3 and the branch source at `feat/betwise-phases-4-6` are not identical:

- Deployed source inlines its Poisson probability calculation; branch source imports `buildPoissonOutcomeProbabilities` from `src/lib/superLogik.ts`.
- The deployed version throws on any prediction insert error; branch source treats PostgreSQL unique-violation code `23505` as an idempotent race and continues.
- Both require the absent Super Logik model/evidence/prediction tables and perform service-role writes after checking the caller's admin role.
- The deployed function was retrieved for source inspection only; it was not invoked.

**Disposition:** Treat the deployed function artifact as a separate release artifact. Before any rollout, compare and explicitly promote a single reviewed source revision, test idempotency under concurrent requests, and verify the exact database migration dependencies. Do not infer deployed behavior from the branch source.

### 11.5 Migration-history precision

The live migration ledger contains 71 entries and ends at version `20261205210035`. The repository migrations dated 4 December and 24 December listed in Section 2 are not represented by matching applied versions in the returned ledger. The live database is not a safe target for blind migration replay; first classify each migration as absent, partially applied, manually satisfied, or conflicting.

### 11.6 Updated Phase 0 gate

Phase 0 is **partially complete, not closed**. The fixture ID crosswalk is complete and the linked market references reconcile, but the following remain open:
1. Explain and resolve the 898 status divergences through an evidence-backed authority map.
2. Identify the one finished fixture with incomplete score and validate its provider record.
3. Reconcile the 1,101 missing season IDs without guessing.
4. Complete the migration-by-migration object and dependency crosswalk.
5. Trace guest-session ID generation, transport, entropy, expiry, and all consumers.
6. Compare deployed and branch Edge Function artifacts and complete authenticated staging tests.

No production SQL, data mutation, migration, Edge Function invocation/deployment, branch reset/rebase, or financial operation was performed during this refresh.
