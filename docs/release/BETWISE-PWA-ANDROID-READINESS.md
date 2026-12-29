# Betwise PWA, account portability and release readiness — Phases 4–6

**Product:** Betwise Football Intelligence  
**Primary journey:** Today → Matches → Match Intel → Saved Drafts → Performance

## Phase 4 — Account and draft portability

- My Slips exports a versioned JSON backup and restores it on another device. It remains local-only; no external-ticket capture UI is added.
- Import validates the backup format/version, rejects invalid JSON, limits imports to 500 selections and accepts only valid prediction-draft records.
- Existing local drafts win over imported entries for the same fixture; imported drafts fill missing fixtures.
- Backup files contain prediction drafts only. They do not include external wager records, stakes, wallet balances, payment history or ledger entries.
- Existing legacy browser-draft migration remains copy-first and continues to normalize old `odds` values to `modelImpliedReference`.
- External ticket capture is not part of the current customer interface. Legacy external-wager storage, where present, remains separate and is not included in draft backups.
- The account Profile includes a My Clubs shortcut in addition to My Slips, Performance, Subscription and legacy balance closure.
- Subscription is currently an informational plan page with activation disabled. No payment or entitlement write is attempted from the client.
- Performance currently shows an explicit unavailable state because the supported scoring service is not connected. It does not show mock metrics or claim that scoring has run.

## Phase 5 — PWA delivery

### Implemented
- Stable manifest identity, root scope and standalone display.
- Existing 192×192 and 512×512 PNG icons plus the Betwise SVG mark.
- iOS home-screen metadata and install guidance.
- Android browser install prompt support where `beforeinstallprompt` is available; browser-menu instructions where no prompt is offered.
- Versioned service-worker cache; obsolete Betwise caches are removed without touching unrelated origin caches.
- Install precache includes the app shell, offline fallback, manifest, public app icons and the built Vite entry JS/CSS extracted from the shell.
- Same-origin hashed assets are cache-first; app navigation is network-first with an app-shell fallback.
- Auth callbacks, credential-bearing URLs, Authorization requests, API paths and all dynamic data remain network-only.
- A new-version prompt lets the user choose when to refresh; the worker does not interrupt a session with an automatic reload.
- The offline notice explains that live fixtures, Intel and account updates need a connection while local drafts remain available on the same browser/device.

### Offline limitations
This is an app-shell fallback, not an offline football database. Fixtures, published predictions, news, account records, subscriptions and wallet/ledger data are not cached. A lazy-loaded route that has not been opened while online may not be available offline.

### Android distribution decision
This repository remains a React/Vite PWA. It does not contain an Android project, Expo client or Capacitor wrapper. A browser-installed PWA is the current delivery surface; it is not a native APK/AAB and does not itself constitute a Google Play release.

Do not add a WebView wrapper just to claim Android support. Revisit Play Store packaging after PWA installability, responsive UI and offline recovery pass real-device QA, then decide explicitly between a Trusted Web Activity/PWA packaging route and a separate native client. Any native client should consume the same server-side Supabase contracts rather than duplicating business logic.

## Phase 6 — Security and release gates

- Service worker does not cache API responses, authorization-bearing requests or auth callback URLs.
- Legacy external-wager schema is not exposed as a current capture workflow and is not merged into the draft store.
- New internal wager and deposit Edge Functions remain retired; legacy payment callbacks, settlement, reconciliation and existing-balance withdrawals remain separate.
- No historical wager, payment, wallet, ledger, crash or evidence data is purged in these phases.
- CI now includes manifest/service-worker cache-boundary tests, prediction-backup tests, targeted ESLint, Vitest, Vite build and Deno checks.

### Manual release QA still required
Test real devices and browsers:
- Android Chrome and Samsung Internet: install prompt, menu install, icon, standalone launch, update prompt and offline reload.
- iOS Safari: Share → Add to Home Screen → Open as Web App; icon, safe-area spacing, install help dismissal and return to Safari.
- Desktop Chromium: install prompt, update prompt, navigation fallback and browser resize.
- Network: online → offline → online; cold offline launch after one successful online visit; unopened lazy route offline; failed API; auth callback; stale worker update.
- Responsive widths: 320, 360, 390, 430, 768, 820, 1023, 1024, 1280 and 1440 CSS px.

### Not claimed
No native Android package, Play Store release, native push notifications, full offline fixture/prediction database, real-device screenshots or production data reconciliation are included.
