# Stage Report — Phase 12: Final project and human assessor workflow

**Date:** 2026-12-29  
**Status:** Verified  
**Scope:** Two-step implementation (schema + data layer, then UI + docs).  
**Mode:** Offline / mock preview — no Supabase backend configured; no remote or production database touched.

## Step 1 — Schema + data layer (complete, verified)

### `supabase/migrations/0022_final_projects.sql` (new)
- `public.final_projects` — id, profile_id, title, description, `status` (draft/submitted/graded), submission_url, submitted_at, graded_at, grade (0–100 check), feedback, assessor_id, timestamps.
- `public.final_project_reviews` — id, project_id, reviewer_id, `review_type` (formative/summative), criteria_scores (jsonb), overall_score (0–100 check), comments, submitted_at, timestamps.
- Deny-by-default RLS on both tables:
  - Learners select/update/insert their own project rows, gated on an active enrolment (`enrolments.status = 'active'`).
  - Learners select reviews of their own projects.
  - Staff manage all via `public.current_user_has_any_role(...)`.
  - No `new.<col>` used in any `WITH CHECK` policy.
- RPCs with `set search_path = public, pg_temp`:
  - `submit_final_project(p_project_id)` — `volatile` (writes); transitions draft→submitted, sets submitted_at.
  - `assign_reviewer(p_project_id, p_reviewer_id)` — `volatile` (writes); staff-only assessor assignment.
  - `record_project_review(p_project_id, p_criteria_scores, p_overall_score, p_comments)` — `volatile` (writes); inserts a summative review and marks the project graded.
  - `is_final_project_submitted(p_profile_id)` — `stable`; true when learner has a submitted or graded project.

### `src/lib/database.ts` (edited)
Added Row/Insert/Update types for `final_projects` and `final_project_reviews` (inside `public.Tables`) and function types for `submit_final_project`, `assign_reviewer`, `record_project_review`, `is_final_project_submitted` (inside `public.Functions`).

### `src/lib/data.ts` (edited)
Added type aliases `FinalProject`, `FinalProjectReview` and typed helpers:
- `getFinalProjects(profileId?)` → `{ projects; source }` (omitting profileId returns all — staff view)
- `submitFinalProject(projectId)` → `{ project; error; source }` (RPC `submit_final_project`)
- `assignReviewer(projectId, reviewerId)` → `{ project; error; source }` (RPC `assign_reviewer`)
- `getFinalProjectReviews(projectId)` → `{ reviews; source }`
- `recordProjectReview(projectId, criteriaScores, overallScore, comments)` → `{ review; error; source }` (RPC `record_project_review`)
- `isFinalProjectSubmitted(profileId)` → `{ submitted; source }` (RPC `is_final_project_submitted`)

Each uses `isSupabaseReady` → Supabase/RPC → catch → mock fallback, returning `{ data, source }` (anon key only).

### `src/mock/data.ts` (edited)
Added `MOCK_FINAL_PROJECTS` (1 graded project) and `MOCK_FINAL_PROJECT_REVIEWS` (1 summative review).

## Step 2 — UI + docs (complete, verified)

### `src/pages/student/FinalProject.tsx` (rewritten)
- Final project view for `/student/final-project`: draft/create form (title, description, http/https submission link), submit for assessment, view grade + assessor feedback, list of reviews.
- Safe http/https link handling: submission links render as `target="_blank"` `rel="noopener noreferrer"` anchors only when the URL parses as http/https; submit button disabled unless a valid http/https link is present.
- `MockIndicator` banner.

### `src/pages/admin/FinalProjectReviews.tsx` (new)
- Staff review queue for `/admin/final-project-reviews` under `RequireStaff`: submitted/graded projects with learner, status, submission link, "Assign to me" (RPC `assign_reviewer`) and "Record review" actions.
- Review form: criteria scores (depth/accuracy/clarity/recommendations), overall score, comments; records via `record_project_review`.
- Submission links open in a new tab only when http/https.
- `MockIndicator` banner.

### Navigation + routes
- Route `/student/final-project` already existed under `RequireStudent` + `StudentShell`; page rewritten from `PreviewPage` placeholder.
- "Final Project" nav item already present in `StudentShell.tsx` (`/student/final-project`, Award icon).
- Route `/admin/final-project-reviews` added in `src/App.tsx` under `RequireStaff` + `AdminShell`.
- "Final Project Reviews" nav item added to `MOCK_ADMIN_NAV` (Assessment group) → renders in `AdminShell.tsx` (icon `ClipboardList`, already imported).

### Docs
- `docs/BUILD_STATUS.md` — Phase 12 marked VERIFIED; last-updated line bumped.
- `STAGE_REPORT_PHASE_12.md` (this file).

## Verification gates (all green)
- `npm run lint` — clean
- `npm run typecheck` — clean
- `npm run test` — passing (1 smoke test)
- `npm run build` — green

## Stop point
Phase 12 is complete. Stop here — do not begin Phase 13 (Badges, certificate engine and public verification). The user will verify migration 0022 and run lint, typecheck, test, and build manually before any Phase 13 work.

## Notes
- Preview mode uses `profile-1` / `staff-1` as fallback profile ids (matches `MOCK_ENROLMENTS`).
- Learner project writes are gated on active enrolment in RLS; staff writes use `current_user_has_any_role`.
- All write RPCs are `volatile`; read RPC `is_final_project_submitted` is `stable`; all use `search_path = public, pg_temp`.
- Submission links are validated as http/https before being rendered as clickable links (`target="_blank"`, `rel="noopener noreferrer"`).
- All final project/review data is clearly labelled mock via `MockIndicator` banners.
- No service-role key is used; data layer is anon-key only.
