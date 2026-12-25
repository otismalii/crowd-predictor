# Project Architecture Rules

## Product and journey
- Betwise is a football intelligence product; Super Logik is its advisory prediction engine.
- Keep one shared five-destination navigation contract across desktop and mobile: Today, Matches, Intel, My Slips and Performance. Profile, subscription and account settings live in the shared account menu.
- The primary customer journey is Today → Matches → Match Intel → Saved Drafts → Performance.
- Keep the Betwise mark, typography, pitch surfaces, page headers, active states and navigation consistent across every customer route. Reuse the shared Navbar, MobileNav, Footer and pitch design tokens; do not create page-specific brand headers.
- Match detail defaults to published Intelligence. Hide unsupported or misleading tabs until their source/data contract exists.

## State and data boundaries
- One prediction-only client state owner: PredictionSlipContext. It stores selections only, not stake, payout, wallet balance, bet placement state or settlement state.
- Legacy localStorage slip keys may be migrated copy-first to the prediction-draft key. Convert legacy `odds` values to `modelImpliedReference`; remove old keys only after the canonical copy has been written successfully.
- A saved prediction selection is a draft, never proof of an externally placed wager.
- ExternalWagerDesk stores only user-confirmed, user-reported external tickets in `external_wager_records`. It remains separate from draft state and model scoring.
- Published predictions and evidence snapshots are immutable. New model runs create versioned rows; feedback is stored separately.
- Use canonical `platform_matches` and provider-backed source data. Never return all fixtures when a requested competition slug is invalid.
- Do not present internally vote-derived odds as bookmaker or external market pricing.

## Retirement and data safety
- Do not add internal real-money wager placement, new wallet deposits, casino or Pop It flows to the customer product.
- Keep a restricted account-only balance closure path for withdrawals of funds already held; new deposits must be rejected.
- Preserve pending payment callbacks/status checks, withdrawals for existing balances, outstanding wager settlement, refunds, in-progress crash-round settlement/cashout, ledger reconciliation and audit paths.
- Preserve historical `bet_slips`, `match_bets`, `wallets`, `transactions`, `ledger_entries`, `crash_rounds`, `crash_bets`, `external_wager_records`, predictions, evidence and outcomes. No destructive purge without backup, dependency analysis, reconciliation, retention and legal review.
- Never drop or truncate financial, wager, payment, settlement or evidence tables as part of UI pruning.
- Keep AI inference, provider credentials and privileged database operations inside server-side Supabase Edge Functions.
- Do not create fake fixtures, model outputs, source records, performance metrics or confidence values to populate a UI.
