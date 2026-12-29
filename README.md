# Betwise + Super Logik

Betwise is a football intelligence product. Super Logik is its advisory prediction engine.

The customer journey is **Today → Matches → Match Intel → Saved Drafts → Performance**. My Slips stores prediction drafts locally. The current customer interface does not capture external bookmaker tickets or operate a betting wallet.

Live at https://betwiseke.vercel.app/

## Product contract

- Published prediction records are versioned and immutable.
- Probabilities and model-implied references are not bookmaker odds or guaranteed outcomes.
- Saved selections are local prediction drafts. Betwise does not submit or settle internal wagers.
- Historical external-ticket schema, where present, is separate from local prediction drafts and is not currently exposed as a customer capture workflow.
- Legacy wager, wallet, payment, ledger, crash and settlement records are preserved for reconciliation, audit and retention review.
- New internal wager, Pop It and wallet-deposit entry points are retired. Pending payment callbacks/status checks, existing-balance withdrawals, settlement and reconciliation remain available for outstanding obligations.
- The account-only Legacy Balance Closure screen exists to review historic wallet/ledger state and withdraw funds already held. It cannot create a deposit or wager.
- Prediction and performance screens display an unavailable state when their supported server service is not connected; no mock forecasts or sample accuracy metrics are shown.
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

## PWA and local drafts

Betwise is currently a React/Vite PWA. Offline mode caches the public app shell and versioned static assets only. Fixtures, forecasts, news, account records and wallet/ledger data remain network-only. My Slips supports versioned JSON backup/restore of local prediction drafts; backups exclude financial and historical records.

This repository does not contain a native Android/Expo/Capacitor project. A browser-installed PWA is not a native APK/AAB or Play Store release.

Run quality checks with `npm run lint`, `npm run test` and `npm run build`.
