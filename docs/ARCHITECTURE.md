# IDPPAG Academy — Architecture (Draft, Phase 0)

> Status: Draft. This describes the intended architecture based on the master spec. It will be confirmed and updated as phases are implemented and as a Supabase project is provisioned.

## Intended stack

| Layer | Technology | Source |
|---|---|---|
| Frontend | React + TypeScript | Spec architecture direction |
| Build tool | Vite | React docs recommendation (react.dev/learn/build-a-react-app-from-scratch) |
| Styling | Tailwind CSS | Spec architecture direction |
| Backend / BaaS | Supabase | Spec architecture direction |
| Database | PostgreSQL (via Supabase) | Spec architecture direction |
| Authentication | Supabase Auth | Spec architecture direction |
| Authorisation | PostgreSQL RLS + role/permission tables | Spec architecture direction |
| File storage | Supabase Storage (private buckets, signed URLs) | Spec architecture direction |
| Server logic | Supabase Edge Functions | Spec architecture direction |
| Payments | Flutterwave (server-verified) | Spec architecture direction |
| Video | Supabase Storage or dedicated streaming provider | To be decided (Phase 6 research) |
| Certificate PDFs | Server-side PDF generation | To be decided (Phase 13 research) |
| Email | Transactional email provider | To be decided |

## Content hierarchy (data, not static UI)

Programme → Course → Module → Lesson → Resources / Assessments

Administered through the admin course builder (Phase 5) without code changes.

## Security baseline

- RLS enabled on every exposed table; deny-by-default.
- Explicit policies for SELECT/INSERT/UPDATE/DELETE per role.
- Service-role key kept server-side only (Edge Functions / trusted backend).
- Private storage buckets with signed URLs for restricted files.
- Audit logs for grade changes, extensions, publishing, payments, certificate issuance/revocation.

> This document is a draft and will be rewritten once the real stack and Supabase project are in place.