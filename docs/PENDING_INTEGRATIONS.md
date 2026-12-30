# IDPPAG Academy — Pending Integrations

Integrations identified from `docs/ARCHITECTURE.md`, `docs/BUILD_STATUS.md`, `src/lib/`, and `supabase/migrations/` that are NOT yet implemented or wired to a live provider. No production credentials or live payment endpoints are used.

## 1. Payments — Flutterwave

- **Status:** Not started (Phase 14).
- **What's needed:** Flutterwave SDK/API integration for programme/course payments, webhook handling, payment verification, reconciliation.
- **Constraint:** Never use production credentials in tests; use Flutterwave sandbox/test mode only.
- **Related files:** `src/pages/student/Payments.tsx`, `src/pages/admin/Payments.tsx`, `src/pages/admin/Reconciliation.tsx`, `src/lib/data.ts`.

## 2. Badges & certificate engine

- **Status:** Not started (Phase 13).
- **What's needed:** Badge criteria and issuance, certificate generation (PDF), public certificate verification page (`/verify-certificate` exists as a route but is a stub).
- **Depends on:** Phase 11 (grading), Phase 12 (final projects).
- **Related files:** `src/pages/student/Badges.tsx`, `src/pages/student/Certificates.tsx`, `src/pages/public/VerifyCertificate.tsx`, `src/pages/admin/Certificates.tsx`.

## 3. Video hosting / streaming provider

- **Status:** To be decided (Phase 6 research, Phase 9 implemented tracking only).
- **What's needed:** Decision on video hosting (Supabase Storage vs dedicated streaming provider), file-size limits, MIME constraints, signed URLs for private videos.
- **Related files:** `supabase/migrations/0016_storage_buckets.sql`, `0019_video_playback.sql`, `src/lib/data.ts` (`getVideoPlaybackProgress`, `recordVideoPlayback`).

## 4. Transactional email provider

- **Status:** Not decided.
- **What's needed:** Email provider for sign-up confirmation, password reset, notifications. `AuthProvider.resetPassword` references `/auth/reset` redirect but no provider is wired.
- **Related files:** `src/components/auth/AuthProvider.tsx` (`resetPassword`).

## 5. Certificate PDF generation (server-side)

- **Status:** To be decided (Phase 13 research).
- **What's needed:** Server-side PDF generation for certificates (Supabase Edge Function or external service).
- **Related files:** None yet (no edge functions implemented).

## 6. Notifications, analytics and institutional dashboards

- **Status:** Not started (Phase 15).
- **What's needed:** In-app notifications, analytics, admin/institutional dashboards.
- **Depends on:** Phases 4–12.

## 7. Edge Functions

- **Status:** None implemented.
- **What's needed:** Supabase Edge Functions for server logic (PDF, webhooks, email) using service_role key kept server-side only.
- **Related files:** `docs/ARCHITECTURE.md` (server logic layer).

## Safety / policy notes

- Do not connect prod billing accounts or run live payments.
- Service-role key must never be in browser code / VITE_ variables.
- Destructive DB operations and data deletion require explicit user confirmation.
