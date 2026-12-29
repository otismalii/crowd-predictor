# Migration workspace

This directory is the handoff boundary for the backend harmonisation stage of the Super LOGIK / Betwise refactor.

## Ownership and sequencing

- **Current priority:** finish and verify the frontend cleanup first.
- **Backend executor:** Lovable, after the frontend acceptance gate is explicitly declared complete.
- **Scope:** inspect and harmonise the existing Supabase schema, migrations, RLS, database functions, Edge Functions, generated types, and frontend/backend contracts.
- **This directory is documentation and planning only.** It does not contain an approved production migration and does not authorise applying SQL or deploying functions.

## Start here

Read [LOVABLE_BACKEND_HARMONIZATION_HANDOFF.md](./LOVABLE_BACKEND_HARMONIZATION_HANDOFF.md) before making backend changes.

Lovable must first produce a read-only inventory and a migration plan. It must not assume the repository migration history matches the live Supabase project.

## Safety boundary

No production DDL/DML, migration application, Edge Function deployment, destructive data operation, financial mutation, reset, or branch repair is authorised by this handoff. Use an isolated development/staging environment, prove forward-only migration replay and regression tests, and request action-specific approval before any production operation.
