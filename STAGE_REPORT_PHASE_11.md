# Stage Report — Phase 11: Grading, rubrics, reassessment and portfolio

**Date:** 2026-12-29  
**Status:** Verified  
**Scope:** Two-step implementation (schema + data layer, then UI + docs).  
**Mode:** Offline / mock preview — no Supabase backend configured; no remote or production database touched.

## Step 1 — Schema + data layer (complete, verified)

### `supabase/migrations/0021_portfolio_grades.sql` (new)
- `public.rubrics` — id, title, description, max_score, is_active, timestamps.
- `public.rubric_criteria` — id, rubric_id, title, description, max_points, position, timestamps.
- `public.assessment_grades` — id, attempt_id, rubric_id, assessor_id, score (>=0 check), feedback, status, graded_at, created_at, updated_at.
- `public.reassessment_requests` — id, attempt_id, reason, status (pending/approved/rejected default pending), reviewed_by, reviewed_at, created_at, updated_at.
- `public.portfolio_items` — id, profile_id, title, description, artifact_url, assessment_id (nullable, references assessments on delete set null), timestamps.
- Deny-by-default RLS on all five tables:
  - Learners select/insert own portfolio-item rows only with active enrolment; select own grades/reassessment requests.
  - Staff manage all via `public.current_user_has_any_role(...)`.
  - No `new.<col>` used in any `WITH CHECK` policy.
- RPCs with `set search_path = public, pg_temp`:
  - `publish_grade(p_attempt_id, p_rubric_id, p_score, p_feedback)` — inserts/upserts an assessment_grades row.
  - `request_reassessment(p_attempt_id, p_reason)` — inserts a reassessment_requests row.
  - `is_reassessment_allowed(p_profile_id, p_attempt_id) → boolean` — true when attempt exists, not passed, and reassessment allowed.

### `src/lib/database.ts` (edited)
Added Row/Insert/Update types for rubrics, rubric_criteria, assessment_grades, reassessment_requests, portfolio_items (inside `public.Tables`) and function types for `publish_grade`, `request_reassessment`, `is_reassessment_allowed` (inside `public.Functions`).

### `src/lib/data.ts` (edited)
Added type aliases `Rubric`, `RubricCriterion`, `AssessmentGrade`, `PortfolioItem` and typed helpers:
- `getRubrics()` → `{ rubrics; source }`
- `getRubricCriteria(rubricId)` → `{ criteria; source }`
- `getGrades()` → `{ grades; source }`
- `publishGrade(attemptId, rubricId, score, feedback)` → `{ grade; error; source }` (RPC `publish_grade`)
- `requestReassessment(attemptId, reason)` → `{ request; error; source }` (RPC `request_reassessment`)
- `isReassessmentAllowed(profileId, attemptId)` → `{ allowed; source }` (RPC `is_reassessment_allowed`)
- `getPortfolioItems(profileId)` → `{ items; source }`
- `addPortfolioItem(profileId, item)` → `{ item; error; source }`

Each uses `isSupabaseReady` → Supabase/RPC → catch → mock fallback, returning `{ data, source }` (anon key only).

### `src/mock/data.ts` (edited)
Added `MOCK_RUBRICS` (1 rubric with inline criteria), `MOCK_RUBRIC_CRITERIA` (3 criteria), `MOCK_ASSESSMENT_GRADES` (empty), `MOCK_REASSESSMENT_REQUESTS` (empty), `MOCK_PORTFOLIO_ITEMS` (1 item).

## Step 2 — UI + docs (complete, verified)

### `src/pages/student/Portfolio.tsx` (rewritten)
- Portfolio list for `/student/portfolio`: title, description, artifact link, created date.
- "Add portfolio item" form (title, description, artifact URL) via `addPortfolioItem`.
- `MockIndicator` banner.

### `src/pages/student/Grades.tsx` (new)
- Grades list for `/student/grades`: attempt, score, status, published date via `getGrades`.
- "Request reassessment" button per attempt, gated by `isReassessmentAllowed`, submitting via `requestReassessment`.
- `MockIndicator` banner.

### `src/pages/admin/Grading.tsx` (rewritten)
- Grading queue for `/admin/grading` under `RequireStaff`: attempts with score/feedback publish form (`publishGrade`), rubric selector, criteria display.
- `MockIndicator` banner.

### `src/pages/admin/Rubrics.tsx` (rewritten)
- Rubric management for `/admin/rubrics` under `RequireStaff`: list rubrics with title/description/active status; create-rubric form (mock-only in preview).
- `MockIndicator` banner.

### Navigation + routes
- Route `/student/grades` added in `src/App.tsx` under `RequireStudent` + `StudentShell` (portfolio route already existed).
- "My Grades" nav item added to `StudentShell.tsx` (`/student/grades`, Award icon).
- Admin `/admin/grading` and `/admin/rubrics` routes and "Grading Queue"/"Rubrics" nav items already existed; pages now real instead of `PreviewPage` placeholders.

### Docs
- `docs/BUILD_STATUS.md` — Phase 11 marked VERIFIED; last-updated line bumped.
- `STAGE_REPORT_PHASE_11.md` (this file).

## Verification gates (all green)
- `npm run lint` — clean
- `npm run typecheck` — clean
- `npm run test` — passing (1 smoke test)
- `npm run build` — green

## Stop point
Phase 11 is complete. Stop here — do not begin Phase 12 (Final project and human assessor workflow). The user will verify migration 0021 and run lint, typecheck, test, and build manually before any Phase 12 work.

## Notes
- Preview mode uses `profile-1` / `staff-1` as fallback profile ids (matches `MOCK_ENROLMENTS`).
- Reassessment is only allowed for attempts that were not passed (`is_reassessment_allowed` RPC).
- All grading/rubric/portfolio data is clearly labelled mock via `MockIndicator` banners.
- No service-role key is used; data layer is anon-key only.
- `search_path = public, pg_temp` set on all new functions; deny-by-default RLS; `current_user_has_any_role` reused; no `new.<col>` in WITH CHECK.
