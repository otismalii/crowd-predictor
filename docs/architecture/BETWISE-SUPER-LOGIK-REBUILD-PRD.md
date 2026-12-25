# Betwise + Super Logik — Product Rebuild PRD

**Status:** Canonical product implementation contract; deployment and production validation gates remain open.  
**Repository:** `otismalii/crowd-predictor`  
**Current implementation base:** `main` (the active Phase 0–3 PR records the exact base commit).  
**Target branch:** `main`

## 1. Product decision

- **Betwise** is the customer-facing product.
- **Super Logik** is the canonical prediction-intelligence engine powering Betwise.
- Prediction intelligence, evidence and transparent performance are the primary product value.
- Betwise is not an internal bookmaker and must not accept or execute real-money wagers.
- Users may create bookmaker-independent prediction slips and manually execute them elsewhere.
- Pop It, casino and unrelated gambling surfaces are excluded from the target product.
- Existing financial and wager records must be preserved until retention, reconciliation and outstanding obligations are resolved. Do not drop tables or erase history as part of UI pruning.

## 2. Product goals

1. Make evidence-backed Super Logik predictions the primary customer journey.
2. Preserve source provenance, input snapshots, model versions and prediction history.
3. Measure prediction quality using accuracy, Brier score, log loss and calibration.
4. Support saved slips independently of actual external wagers.
5. Let users optionally record externally placed wagers; records must be explicitly user-confirmed.
6. Unify authentication, profile, subscription and entitlement state.
7. Remove casino and internal real-money betting from the target customer experience.
8. Make the application mobile-first, responsive, accessible and operationally observable.

## 3. Non-goals

- Operating a bookmaker or holding customer betting balances.
- New internal cash deposits, internal wager placement, cash-outs or wager settlement in the new customer journey. A secondary legacy balance-closure route may remain for withdrawals of funds already held.
- Casino games, Pop It, crash games or gambling promotions.
- Automated bookmaker execution.
- Guaranteed-win claims, fabricated probabilities, hard-coded ROI or invented model performance.
- Creator monetisation or unrelated social features until separately justified.

## 4. Primary customer journey

1. **Today:** discover relevant fixtures, prediction summaries, evidence freshness and live status.
2. **Match detail:** inspect team identity, competition, fixture state, published model output, history and available source context.
3. **Prediction evaluation:** inspect probability distribution, supporting evidence, uncertainty, model version and generation timestamp.
4. **Save/build slip:** add eligible predictions to a personal slip. A slip is a draft, never a wager.
5. **External execution:** copy/share the slip or follow a supported external bookmaker reference. Betwise does not submit the wager.
6. **Optional wager record:** user confirms external execution and enters bookmaker, odds, stake and time.
7. **Outcome verification:** predictions and user-recorded wagers are resolved independently.
8. **Performance:** show transparent prediction metrics and separately labelled user-reported wager performance.

## 5. Primary navigation

Use one navigation contract across desktop and mobile. Mobile primary navigation should have no more than five destinations:

- **Today** — personalised intelligence overview and key fixtures.
- **Matches** — live, upcoming and completed fixtures.
- **Intel** — source-aware news, transfer records and published prediction discovery.
- **My Slips** — local prediction drafts and separately labelled, user-confirmed external wager records.
- **Performance** — prediction history, scoring and calibration.

Profile, preferences, subscription, billing and settings belong in the shared account menu, not a primary navigation slot.

Secondary destinations may include match detail, sources, teams, competitions, calendar and subscription management.

## 6. Scope decisions

### Retain as core

- Fixtures, teams, competitions, results and live match events.
- Match detail pages, rebuilt around prediction intelligence.
- Provider registry, ingestion provenance and source administration.
- News and transfers where they materially support match context.
- Followed teams and user preferences.
- Prediction records, outcome verification and performance history.

### Refactor

- Sportsbook home into **Today**.
- Quick markets into prediction-market filters.
- Internally generated vote-derived odds are not presented as external market prices. External market context may be added only when a provider supplies source-attributed, timestamped price snapshots.
- Existing bet slip into a bookmaker-independent prediction slip.
- My Bets into separate saved slips and user-confirmed external wager tracking.
- Profile into one unified account profile.
- Guest identity into one coherent anonymous-to-registered identity lifecycle.
- Remove new deposit controls. Keep a restricted legacy balance-closure screen for reviewing old ledger entries and requesting withdrawal of an existing balance, without new deposit or wager controls.

### Remove from target customer product

- Pop It and crash-game experiences.
- Casino routes, navigation, promotions and retention mechanics.
- Internal real-money bet placement and settlement flows.
- Internal betting wallet deposits, withdrawals and cash-out flows.
- Free-bet and promotional wagering mechanics.

Retirement is conditional on inventorying historical financial data, open wagers, settlement obligations, pending payment callbacks, withdrawals, dependencies and retention requirements. Disable new deposit and wager entry points while preserving pending-payment reconciliation, existing-balance withdrawals, settlement and audit paths.

## 7. Canonical domain and state ownership

| Domain | Canonical authority | Rule |
|---|---|---|
| Identity | Supabase Auth | One user identity |
| Private profile | Authorised profile service / private profile record | Not public by default |
| Public profile | Restricted derived projection | Explicitly publishable fields only |
| Subscription | Server-authoritative subscription service | Profile plan label is not authority |
| Entitlements | Server-side entitlement resolver | Enforce on API and database boundaries |
| Fixtures | Canonical fixture records | Reconcile provider identities |
| Odds | Immutable odds snapshots | Preserve provider and observation time |
| Predictions | Super Logik prediction records | Immutable after publication |
| Evidence | Source and input snapshots | Reconstructable provenance |
| Outcomes | Verified outcome records | Separate from prediction generation |
| Slips | User-owned saved slip records | Draft, not wager |
| External wagers | Explicit user-confirmed records | Never inferred from a slip |
| Performance | Deterministic derived calculations | Reproducible from canonical records |

### State-management constraints

- Authentication state belongs to Supabase Auth.
- Profile state is fetched and invalidated through one profile service.
- Subscription state is read from the server-authoritative subscription service.
- Entitlements are resolved server-side; client flags are presentation only.
- Predictions are read from canonical immutable records.
- URL state owns shareable filters and navigation parameters.
- Local UI state owns ephemeral drawers, tabs and transient controls.
- Slip drafts may be local-first and optionally persisted for authenticated users.
- A user-recorded external wager requires an explicit confirmation action.
- Performance is derived server-side and must be independently recalculable.
- Do not introduce parallel global state stores without a documented ownership need.

## 8. Super Logik prediction lifecycle

```text
Provider/source ingestion
        |
Canonical fixture reconciliation
        |
Immutable input + evidence snapshots
        |
Model selection and version pinning
        |
Prediction generation
        |
Data-quality and publication validation
        |
Immutable published prediction
        |
Verified match outcome
        |
Deterministic scoring and calibration
        |
Historical performance
```

Each published prediction must retain, at minimum:

- `fixture_id`
- `market_id`
- `model_id`
- `model_version`
- `input_snapshot_id`
- `evidence_snapshot_id`
- `probability_distribution`
- `generated_at`
- `published_at`
- `prediction_status`
- `outcome_id`
- `scored_at`

A later model run must create a new prediction/versioned record; it must never silently overwrite a published historical prediction. Do not publish a prediction when required data-quality conditions are not met. Display missing evidence and uncertainty honestly.

## 9. Prediction performance

Required metrics:

- Accuracy with resolved sample size and time window.
- Brier score.
- Log loss.
- Calibration by probability band and market.
- Coverage and unresolved prediction counts.
- User-reported wager ROI, strictly separated from model prediction performance.

No hard-coded ROI, synthetic historical results, random confidence scores or unsupported AI advantage claims. Ranking eligibility must account for sample size, coverage, market mix and transparent scoring rules.

## 10. Unified profile and subscription

### Profile

One authenticated user owns one profile and all private activity. Public profile projection must be separate from private account data.

Public fields are opt-in: username, avatar, bio, optional followed teams and explicitly published prediction-performance statistics.

Private fields include email, phone, billing history, payment references, subscription status, security settings, private slips and tracked wager records.

### Subscription domain

Proposed objects (names are logical proposals, not assertions about existing schema):

- `subscription_plans` — plan catalogue, prices and billing intervals.
- `plan_features` — feature definitions and limits.
- `subscriptions` — user subscription contract and lifecycle.
- `subscription_payments` — verified payment records.
- `subscription_events` — append-only lifecycle audit.
- `user_entitlements` — grants or a derived entitlement view.
- `billing_customers` — provider customer references where needed.

Proposed lifecycle states: `trialing`, `active`, `past_due`, `grace_period`, `cancelled`, `suspended`, `expired`, `refunded`. Exact transitions, grace rules, trial availability, prices and feature limits require product approval before implementation.

Payment requirements:

- Verify M-Pesa/PesaPal callbacks server-side.
- Make callback processing idempotent.
- Never grant entitlement from a client-side success state.
- Keep subscription billing separate from legacy betting wallet records.
- Define cancellation, renewal, refund, expiry and grace-period behaviour explicitly.

## 11. Frontend domain boundaries

Proposed organisation:

```text
src/
  app/
    routing/
    providers/
  domains/
    identity/
    profile/
    subscription/
    fixtures/
    intelligence/
    predictions/
    slips/
    tracked-wagers/
    performance/
  shared/
    components/
    hooks/
    api/
    validation/
```

This is a boundary proposal, not a mandate to move every file mechanically. Preserve working functionality where it fits the target domain. Use a single remote-data lifecycle strategy (for example, TanStack Query) rather than duplicating server state in multiple contexts.

## 12. Backend and security requirements

- Separate prediction operations from historical financial operations.
- Authenticate and authorise all privileged ingestion, scoring and administrative jobs.
- Scheduler-only functions require a verifiable scheduler credential or equivalent trusted invocation mechanism.
- Service-role credentials must never be exposed to clients.
- Use idempotency keys and auditable job records for ingestion and scoring.
- Enforce subscription entitlements server-side.
- Keep RLS policies aligned with canonical ownership and role boundaries.
- Preserve append-only audit and financial history where required.
- Review every SECURITY DEFINER function, grant, trigger, payment callback and privileged Edge Function before production changes.

Previously observed source-level risks requiring revalidation include `verify_jwt = false` on `sync-live`, `provider-sync` and `sync-content`, and privileged service-role operations in those handlers. Their deployed exposure is not established by repository source alone.

## 13. Migration and retirement safeguards

Before removing legacy betting/casino implementation:

1. Inventory all routes, imports, feature flags, Edge Functions, SQL functions, triggers and scheduled jobs.
2. Identify open wagers, unsettled balances, pending withdrawals, refunds and payment disputes.
3. Reconcile historical ledger and wallet records.
4. Define retention and user-access rules for historical records.
5. Disable new execution paths and verify no client route can reach them.
6. Preserve read-only historical access where legally and operationally required.
7. Remove dead code only after dependency and production checks.

Never drop financial tables or delete user records as a shortcut to product pruning.

## 14. Delivery phases and gates

### Phase 0 — Complete inventory
Review all migrations, RLS, grants, SECURITY DEFINER functions, triggers, payment callbacks, Edge Functions, routes and production dependencies.

**Gate:** evidence-backed dependency map and retention plan.

### Phase 1 — Canonical model
Approve identity, profile, subscription, entitlement, fixture, evidence, prediction, slip and tracked-wager schemas.

**Gate:** every important state has one canonical owner.

### Phase 2 — Super Logik engine
Implement immutable inputs, evidence provenance, model versioning, publication validation and deterministic scoring.

**Gate:** predictions can be reconstructed and historical performance recalculated.

### Phase 3 — Customer app rebuild
Replace sportsbook-first home, navigation, match detail, slips and profile with the intelligence-led journey.

**Gate:** full discovery-to-performance flow works without casino or internal cash betting.

### Phase 4 — Identity and subscriptions
Unify anonymous-to-registered identity, private/public profiles, billing and entitlements.

**Gate:** one account and server-enforced access rules.

### Phase 5 — Legacy retirement
Disable and retire casino and internal betting execution after reconciliation and retention checks.

**Gate:** no customer route or unauthorised function can invoke retired flows.

### Phase 6 — Verification
Run build, lint, automated tests, RLS/security tests, payment idempotency tests, prediction lifecycle tests, mobile UX checks, performance checks and failure recovery.

**Gate:** reproducible verification evidence and deployment approval.

## 15. Acceptance criteria

- Guest browsing does not create a competing independent identity.
- Guest-to-user conversion preserves authorised history without duplication.
- One account has one authoritative private profile.
- Public profiles do not expose private contact or billing fields.
- Expired or unpaid subscriptions cannot access paid features through direct API calls.
- Duplicate or failed payment callbacks cannot create duplicate entitlements.
- Published predictions cannot be overwritten by later model runs.
- Prediction accuracy, Brier score and log loss are independently recalculable.
- A saved slip cannot be mistaken for a placed wager.
- External wager records require explicit user confirmation.
- Prediction performance is calculated from verified outcomes; user-reported external tickets remain separately labelled and are never mixed into model metrics.
- Casino routes, internal cash-betting endpoints and new-deposit endpoints are inaccessible after retirement; pending payment reconciliation and legacy-balance withdrawals remain available.
- Privileged ingestion and scoring jobs reject unauthorised callers.
- Mobile navigation has at most five primary destinations.
- No production migration runs without backup, rollback plan and verified staging results.

## 16. Open decisions

The following are intentionally unresolved and must not be invented:

- Subscription plan names, prices and billing intervals.
- Trial availability, grace period and cancellation rules.
- Which intelligence features are free, paid or metered.
- Whether external bookmaker links are supported initially and which providers are approved.
- Which historical betting records remain visible to users and for how long.
- Whether any creator/community feature has a justified place in the rebuilt product.
- Exact prediction markets and minimum evidence thresholds for publication.

## 17. Audit limitations

This PRD is based on a repository-level source review. The earlier audit inspected application routing, selected contexts/services, Pop It integration, selected Edge Functions and repository configuration. It did **not** complete all 42 SQL migrations, all RLS policies, all financial SQL functions, live Supabase state, production deployment state, or a build/test run. Those remain mandatory Phase 0 work. This document does not claim those areas have been verified.
