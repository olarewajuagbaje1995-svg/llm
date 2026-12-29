# IDPPAG Academy — Security Review (Draft, Phase 0)

> Status: Draft. No security implementation exists yet. No Supabase project is provisioned.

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

## Known gaps (to be closed in Phases 2, 6, 14, 16)

- No RLS policies written yet.
- No storage policies written yet.
- No Edge Functions written yet.
- No payment webhook verification implemented.
- No rate limiting configured.
- No MFA configuration.
- No audit-log table implemented.

## Outstanding risks

- No Supabase project provisioned → live security cannot be tested yet.
- Flutterwave webhook signature verification not yet researched against current docs.
- Video provider and signed playback not yet decided.
