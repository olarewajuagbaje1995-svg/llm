# IDPPAG Academy — Database Schema (Draft, Phase 0)

> Status: Draft. No migrations or schema exist yet. No Supabase project is provisioned. This is a planning inventory derived from the spec's cross-phase data model checklist, NOT permission to create every table blindly.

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

## Business invariants to enforce

- An enrolment links a student to the relevant programme/course/cohort.
- A student cannot access paid content without valid access entitlement.
- A published scenario assessment has exactly three active scenarios.
- A student has one selected scenario per assessment attempt.
- A passed assessment creates at most one portfolio item for the relevant pass.
- Original challenge deadlines are preserved; extensions are separate approved records.
- Only authorised assessors can record final project decisions.
- A certificate is issued only once per qualifying enrolment/award unless a controlled replacement process is used.
- Payment confirmation is verified and idempotent.
- Published course changes do not silently alter historical assessment evidence.

> No migrations have been written or applied. All schema work will be done per phase, one migration at a time, once a Supabase project is available or local dev tooling is set up.