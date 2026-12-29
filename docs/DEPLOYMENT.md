# IDPPAG Academy — Deployment (Draft, Phase 0)

> Status: Draft. No deployment target or pipeline exists yet.

## Environments

- Local development: frontend only, Supabase in mock mode (no Supabase project linked).
- Staging: to be configured once a Supabase project is provisioned.
- Production: not yet configured.

## Deployment approach (to be confirmed)

Frontend: static build (Vite) deployed to a static host or edge platform.
Backend: Supabase project (Dashboard/CLI), Edge Functions deployed via Supabase CLI or Dashboard.
Migrations: applied via Supabase SQL editor or CLI, forward-only, never destructive on production.

## Secrets

- `.env` files kept out of version control.
- `.env.example` lists variable names only, never real values.
- Supabase service-role key and Flutterwave secret key kept server-side only.

## Release procedure

Not yet defined. Will be added in Phase 16 with backup/restore procedure and operational runbook.
