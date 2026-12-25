# Betwise + Super Logik

Betwise is a football intelligence product. Super Logik is its advisory prediction engine.

The customer journey is **Today → Matches → Match Intel → Saved Drafts → Performance**. Users may optionally record a ticket they have already placed with an external bookmaker; that record is separate from drafts and is explicitly self-reported.

Live at https://betwiseke.vercel.app/

## Product contract

- Published prediction records are versioned and immutable.
- Probabilities and model-implied references are not bookmaker odds or guaranteed outcomes.
- Saved selections are local prediction drafts. Betwise does not submit or settle internal wagers.
- User-reported external ticket records are separate, account-scoped records; they do not change model-performance metrics.
- Legacy wager, wallet, payment, ledger, crash and settlement records are preserved for reconciliation, audit and retention review.
- New internal wager, Pop It and wallet-deposit entry points are retired. Pending payment callbacks/status checks, existing-balance withdrawals, settlement and reconciliation remain available for outstanding obligations.
- The account-only Legacy Balance Closure screen exists to review historic wallet/ledger state and withdraw funds already held. It cannot create a deposit or wager.
- Fixtures and model outputs must come from connected canonical data. No placeholder fixtures, synthetic predictions or fabricated scores.
- AI inference, provider credentials and privileged database operations remain server-side in Supabase Edge Functions.

## Stack

- React 18 + Vite 5 + TypeScript + Tailwind CSS
- TanStack Query, React Router, Framer Motion
- Supabase (PostgreSQL, Auth, Edge Functions, Realtime)

## Development

```bash
npm install
npm run dev
```

Run quality checks with `npm run lint`, `npm run test` and `npm run build`.
