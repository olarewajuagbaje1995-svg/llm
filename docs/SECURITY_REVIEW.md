# IDPPAG Academy — Security Review (Draft, Phase 0)

> Status: Draft (Phase 2). RLS policies for `profiles`, `staff_profiles`,
> `roles`, `permissions`, `user_roles`, and `audit_logs` have been authored
> locally under `supabase/migrations/`. No Supabase project is provisioned and
> live security cannot be tested yet.

## Security baseline (spec Section 9)

- RLS enabled on every exposed table.
- Explicit policies for SELECT, INSERT, UPDATE, DELETE.
- Deny by default; grant only what each role needs.
- Never place Supabase service-role keys or payment secrets in frontend code.
- Validate input on both client and server.
- Private storage buckets and storage policies.
- Signed URLs for restricted files.
- Protect privileged staff accounts with MFA where available.
- Audit trails for grade changes, extensions, content publishing, payment actions, certificate issuance/revocation.
- Rate limits and abuse protection on public endpoints.
- Define retention, export, correction, and deletion workflows.
- Avoid collecting unneeded personal information.
- Security and privacy testing before launch.

## Roles (least-privilege RBAC)

Super Administrator, Institutional Executive/CEO, Registrar, Academic Director, Programme Coordinator, Instructor, Assessor, Examination Officer, Finance Officer, Student Support Officer, Quality Assurance Officer, Student.

## Phase 2 implementation (authored, not applied)

The migrations under `supabase/migrations/` implement:

- **RLS enabled** on `profiles`, `staff_profiles`, `roles`, `permissions`, `user_roles`, `audit_logs` (deny-by-default).
- **Explicit per-operation policies** for SELECT, INSERT, UPDATE, DELETE where applicable:
  - `profiles`: owner read/insert/update/delete; staff read.
  - `staff_profiles`: owner read; privileged staff read/insert/update; super administrator delete.
  - `user_roles`: owner read own assignments; staff read/insert/update; super administrator/registrar delete.
  - `audit_logs`: authenticated insert (actor_id = auth.uid()); owner/staff select; no UPDATE/DELETE (immutable).
- **Non-recursive helper functions** with fixed `search_path` (`public, pg_temp`): `current_user_role_codes()`, `is_my_profile()`, `can_manage_audit_logs()`.
- **`audit_logs`** is append-only (insert + select policies only) to preserve an immutable trail.

## Known gaps (to be closed in Phases 2, 6, 14, 16)

- No storage policies written yet.
- No Edge Functions written yet.
- No payment webhook verification implemented.
- No rate limiting configured.
- No MFA configuration.
- No live security testing (no Supabase project provisioned).

## Outstanding risks

- No Supabase project provisioned → live security cannot be tested yet.
- Flutterwave webhook signature verification not yet researched against current docs.
- Video provider and signed playback not yet decided.
