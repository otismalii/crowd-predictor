# Betwise + Super Logik — Phase 0–3 harmonisation and safe retirement

**Target branch:** `main`  
**Implementation branch:** `feat/betwise-phases-0-3`  
**Product contract:** `docs/architecture/BETWISE-SUPER-LOGIK-REBUILD-PRD.md`

## Product and journey

Betwise is the customer-facing football intelligence product. Super Logik is its advisory prediction engine.

**Today → Matches → Match Intel → Saved Drafts → Performance**

Intel is a primary destination inside the same app, not a separate microsite. The shared account menu contains Profile and Subscription. A Legacy Balance Closure route remains available from the account menu/profile for users who still have historic wallet funds; it is not a primary destination.

## Shared design system

The five primary destinations share:
- the existing Betwise SVG mark from `FootballGlyphs`;
- DM Sans for body copy, Barlow Condensed for display and IBM Plex Mono for numeric/technical values;
- the existing pitch palette and tokens (`pitch-page`, `pitch-hero`, `pitch-kicker`, `pitch-display`, `pitch-tab`);
- one route registry shared by desktop and mobile navigation;
- one page shell using the same Navbar and Footer on Today, Matches, Intel, Match Detail, My Slips and Performance.

Desktop navigation begins at the tablet breakpoint; mobile uses the same five destinations. Profile is no longer substituted for Intel in the mobile bar.

## State ownership and local migration

`PredictionSlipContext` is the only client-side state owner for saved prediction selections. Its canonical selection value is `modelImpliedReference`; it does not store a stake, payout, internal wager or settlement state.

The local migration:
1. reads `betwise.prediction-drafts.v1`;
2. reads the old `betwise.betslip.v1` and `pagaza.betslip.v1` keys;
3. normalises old `odds` properties into `modelImpliedReference`;
4. merges selections by fixture/market/selection, preferring the canonical key if it already has that selection;
5. writes the new canonical key before removing any old key.

If the canonical write fails, the old keys are kept. This is browser-local state migration only; it does not alter server-side wager or financial history.

`external_wager_records` remains separate. A user enters the actual bookmaker, stake, ticket odds and placement time only after placing an external ticket and explicitly confirming the record. Those records are user-reported and are not mixed into Super Logik performance.

## Frontend/backend contract

| Surface | Canonical data/state | UI contract |
|---|---|---|
| Today / Matches | `platform_matches`, teams and competitions | Canonical fixtures only; a bad competition slug returns no fixtures, not every fixture |
| Intel | `news_items`, transfers, followed-club IDs and published predictions | Followed clubs and article-discovered teams are different states; published predictions are a first-class Intel filter |
| Match Intel | `super_logik_predictions` and `super_logik_models` | Published/timestamped records only; show model version, method/sample details where present and calibration limitations |
| Evidence | `super_logik_evidence_snapshots` | Raw snapshots remain service-role-only; public UI shows only authorised prediction metadata |
| Drafts | `PredictionSlipContext` / browser localStorage | No internal stake, payout, place-bet or settlement state |
| External wager records | `external_wager_records` | Separate, account-scoped and explicitly user-confirmed |
| Performance | `fn_super_logik_performance()` | Verified outcomes only; external wager records excluded |
| Legacy wager history | `bet_slips`, `match_bets` | Retained for historical obligations; not represented as drafts |
| Legacy money | `wallets`, `transactions`, `ledger_entries` | Retained for reconciliation; account-only closure UI can request withdrawal of an existing balance |
| Pop It | `casino_games`, `crash_rounds`, `crash_bets` | New game rounds/stakes disabled; in-progress rounds still settle and already-open stakes retain cashout |

## Retired UI and entry points

The following customer-facing source files are removed from the application:
- internal real-money `BetSlipDrawer`;
- vote-derived market/odds surfaces (`MarketBoard`, `OddsButton`, `MarketReferenceBoard`);
- old fixture card that combined match display with wager controls;
- old `Sportsbook`, `MyBets`, `Wallet`, `Leaderboard` and Pop It page;
- old `DepositWithdraw` and wallet-only skeleton;
- inactive `DailyFreeBetProgress` widget, which did not issue any actual free-bet credit.

The new `MyMatches` page is a followed-club fixture list without odds or wager actions. Match Detail now starts on Intel and no longer shows the vote-derived market reference tab or unsupported lineup tab. The repeated placeholder Super Logik explainer on Today is removed; users can enter the dedicated Intel area from the shared nav or the Today hero.

## Server-side retirement and legacy payout

- `place-bet` returns `410 INTERNAL_WAGERING_RETIRED` and performs no writes.
- Client execution rights on `fn_place_bet_slip` are revoked from PUBLIC, anon and authenticated; service-role access remains for controlled legacy operations.
- Pop It is marked disabled. The crash Edge Function rejects new `place_bet` calls and does not open new rounds. It continues ticking/settling existing active rounds and supports cashout of an already-open legacy stake.
- `pesapal-deposit` returns `410 DEPOSITS_RETIRED` and does not create a transaction or contact PesaPal.
- PesaPal callback/status and payment retry handlers remain to reconcile deposits already initiated.
- `pesapal-withdraw` remains available for existing wallet balances and outstanding payout obligations. The Legacy Balance Closure page reads the user’s historical balance/ledger and requests an existing-balance withdrawal only; it has no new deposit, wager or casino action.
- Read-only MCP access to a user’s legacy wallet and wager history remains clearly labelled as historical/read-only.

## Historical data deliberately retained

No `DELETE`, `TRUNCATE` or `DROP` is performed against financial or wager tables. Retained records include:
- `bet_slips` and `match_bets`;
- `wallets`, `transactions` and `ledger_entries`;
- `crash_rounds` and `crash_bets`;
- `external_wager_records`;
- published predictions, evidence snapshots and verified outcomes.

Existing wager settlement, refunds, active-round settlement/cashout, pending-payment callbacks/status, legacy withdrawals and ledger reconciliation remain available for outstanding obligations.

Physical data purging remains a separate controlled task requiring a per-table dependency map, verified backup, open-balance/wager reconciliation, retention/legal approval and rollback plan. UI cleanup is not a reason to erase history.

## Explicitly out of scope

- Native Android, Expo or Capacitor conversion;
- PWA offline redesign;
- model inference, calibration or provider ingestion changes;
- disabling legacy withdrawal, callback, settlement or reconciliation paths;
- destructive database clean-up.

## Verification gates

- The same five primary destinations appear on desktop and mobile.
- Intel is reachable from the primary nav on every customer route.
- The Betwise logo, font stack, pitch surfaces and footer are consistent on the primary journey, Profile and Subscription.
- Match Detail defaults to Intel and does not show unsupported lineup or internally generated market-price tabs.
- A prediction can be saved, removed, copied and shared without stake or wager submission.
- External ticket recording requires user confirmation and preserves the actual placement time.
- `/wallet` displays historical balance/ledger and only permits a withdrawal request for existing funds; new deposit intents return 410.
- New internal wager and Pop It stake entry points return a retirement response; existing active rounds still settle.
- No historical financial/wager table is deleted.
- Lint, Vitest, build and Deno checks pass before merge.
- Manual visual QA still required at 320, 360, 390, 430, 768, 820, 1023, 1024, 1280 and 1440 CSS px.
