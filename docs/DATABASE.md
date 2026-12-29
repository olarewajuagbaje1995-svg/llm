# IDPPAG Academy — Database Schema (Draft, Phase 0)

> Status: Draft (Phase 2). Migrations for `profiles`, `staff_profiles`, `roles`,
> `permissions`, `user_roles`, and `audit_logs` have been authored locally under
> `supabase/migrations/`. No Supabase project is provisioned and no migrations
> have been applied to a remote database. All tables are draft/offline until a
> real Supabase project is linked.

## Likely domains (from spec)

| Domain | Example entities |
|---|---|
| Identity | profiles, staff_profiles, roles, permissions, user_roles |
| Academic catalogue | programmes, courses, course_versions, modules, lessons, lesson_resources |
| Delivery | cohorts, cohort_courses, enrolments |
| Challenge | challenge_templates, challenge_days, challenge_activities, student_activities, extension_requests |
| Video | video_assets, playback_sessions, playback_events, lesson_progress |
| Assessment | assessments, scenarios, questions, assessment_attempts, scenario_selections |
| Submissions | submissions, submission_files, rubrics, rubric_criteria, grades, feedback |
| Portfolio | portfolio_items |
| Final project | final_projects, project_submissions, assessor_assignments, assessor_decisions |
| Credentials | badge_definitions, badge_awards, certificates, certificate_events |
| Finance | invoices, payments, refunds, payment_events |
| Communications | announcements, notifications, notification_deliveries |
| Governance | audit_logs, platform_settings |

## Principles to follow (spec Section 8)

- Normalised relational PostgreSQL tables with foreign keys, constraints, indexes, timestamps.
- UUID primary keys unless an established convention dictates otherwise.
- `created_at` and `updated_at` where appropriate.
- Unique constraints for business invariants (e.g., one scenario selection per enrolment and assessment).
- Every schema change as a numbered, forward-only SQL migration.
- Deny-by-default RLS on every exposed table; explicit policies per operation.
- Private storage buckets; signed URLs for restricted files.
- Never store large video binaries in database rows.

## Phase 2 migrations (authored, not applied)

The following forward-only migrations exist under `supabase/migrations/`:

| Migration | Table | Linked to auth.users | RLS |
|---|---|---|---|
| `0001_create_roles.sql` | `public.roles` | No | Enabled, deny-by-default |
| `0002_create_permissions.sql` | `public.permissions` | No | Enabled, deny-by-default |
| `0003_create_profiles.sql` | `public.profiles` | Yes (`profiles.id → auth.users.id`) | Enabled, per-op policies |
| `0004_create_staff_profiles.sql` | `public.staff_profiles` | Yes (`staff_profiles.id → auth.users.id`) | Enabled, per-op policies |
| `0005_create_user_roles.sql` | `public.user_roles` | Yes (via `profiles`) | Enabled, per-op policies |
| `0006_create_audit_logs.sql` | `public.audit_logs` | Yes (`audit_logs.actor_id → auth.users.id`) | Enabled, append-only |

Each migration includes: UUID primary keys, foreign keys with `on delete cascade`, constraints, indexes, `created_at`/`updated_at` timestamps, `comment` annotations, `enable row level security`, explicit `SELECT`/`INSERT`/`UPDATE`/`DELETE` policies, and non-recursive helper functions with a fixed `search_path` (`public, pg_temp`).

Helper functions:
- `public.current_user_role_codes()` → `setof text` — role codes for `auth.uid()`
- `public.is_my_profile(profile_id uuid)` → `boolean`
- `public.can_manage_audit_logs()` → `boolean`

## Typed database definitions

A draft, hand-written type surface lives in `src/lib/database.ts` (`Database` interface). It is NOT generated from a real Supabase project and must be regenerated via the Supabase CLI once a project is linked.

> No migrations have been written or applied to any remote/production database. All schema work is local and offline until a Supabase project is linked.