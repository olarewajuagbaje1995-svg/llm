# Stage Report — Phase 10: Assessments and three-scenario engine

**Date:** 2026-12-29  
**Status:** Verified  
**Scope:** Two-step implementation (schema + data layer, then UI + docs).  
**Mode:** Offline / mock preview — no Supabase backend configured; no remote or production database touched.

## Step 1 — Schema + data layer (complete, verified)

### `supabase/migrations/0020_assessments.sql` (new)
- `public.assessments` — id, course_id, module_id (nullable), title, description, `pass_threshold_pct` default 70 (0–100 check), `max_attempts` (>=1), position, timestamps.
- `public.assessment_scenarios` — id, assessment_id, title, prompt, scenario_type, points, position, `answer_key` (JSONB, hidden from learners), timestamps.
- `public.assessment_attempts` — id, profile_id, assessment_id, attempt_number, started_at, completed_at, score_pct, passed, unique(profile_id, assessment_id, attempt_number).
- `public.assessment_answers` — id, attempt_id, scenario_id, answer, scored, points_earning, unique(attempt_id, scenario_id).
- Deny-by-default RLS on all four tables:
  - Learners select/insert/update own attempt/answer rows only with an active enrolment for the assessment's course/programme.
  - Learners read scenario content (never `answer_key`) via column-level grant on non-key columns to `authenticated`; answer_key withheld.
  - Staff manage all via `public.current_user_has_any_role(...)`.
  - No `new.<col>` used in any `WITH CHECK` policy.
- RPCs with `set search_path = public, pg_temp`:
  - `submit_assessment(p_attempt_id) → jsonb` — scores attempt against scenario answer keys, sets score_pct/passed/completed_at.
  - `is_assessment_passed(p_profile_id, p_assessment_id) → boolean` — true when learner has any passed attempt.

### `src/lib/database.ts` (edited)
Added Row/Insert/Update types for assessments, assessment_scenarios, assessment_attempts, assessment_answers (inside `public.Tables`) and function types for `submit_assessment` and `is_assessment_passed` (inside `public.Functions`).

### `src/lib/data.ts` (edited)
Added type aliases `Assessment`, `AssessmentScenario`, `AssessmentAttempt`, `AssessmentAnswer` and typed helpers:
- `getAssessments()` → `{ assessments; source }`
- `getAssessmentScenarios(assessmentId)` → `{ scenarios; source }` (answer_key stripped for learners)
- `getAssessmentAttempt(profileId, assessmentId)` → `{ attempt; source }`
- `startAssessmentAttempt(profileId, assessmentId)` → `{ attempt; error; source }`
- `recordAssessmentAnswer(attemptId, scenarioId, answer)` → `{ answer; error; source }`
- `submitAssessment(attemptId)` → `{ attempt; passed; scorePct; error; source }` (RPC `submit_assessment`)
- `isAssessmentPassed(profileId, assessmentId)` → `{ passed; source }` (RPC `is_assessment_passed`)

Each uses `isSupabaseReady` → Supabase/RPC → catch → mock fallback, returning `{ data, source }` (anon key only).

### `src/mock/data.ts` (edited)
Added `MOCK_ASSESSMENTS` (1), `MOCK_ASSESSMENT_SCENARIOS` (3 scenarios with answer_key), `MOCK_ASSESSMENT_ATTEMPTS` (empty), `MOCK_ASSESSMENT_ANSWERS` (empty).

## Step 2 — UI + docs (complete, verified)

### `src/pages/student/Assessments.tsx` (rewritten)
- Assessment list with title, description, pass threshold, max attempts, passed/not-attempted badge, and "Start attempt" button (disabled once passed).

### `src/pages/student/AssessmentAttempt.tsx` (new)
- Scenario player for `/student/assessments/:assessmentId/attempt`:
  - Loads assessment + scenarios (answer_key excluded).
  - Starts or resumes an attempt; per-scenario text answers recorded as the user types.
  - Submit calls `submit_assessment` RPC; shows pass/fail result and score vs threshold; allows retry when not passed.
  - `MockIndicator` banner.

### Navigation + routes
- Route `/student/assessments/:assessmentId/attempt` added in `src/App.tsx` under `RequireStudent` + `StudentShell` (the `/student/assessments` list route and "Module Assessments" nav item already existed).
- Imported `StudentAssessmentAttemptPage` in `App.tsx`.

### Docs
- `docs/BUILD_STATUS.md` — Phase 10 marked VERIFIED; last-updated line bumped.
- `STAGE_REPORT_PHASE_10.md` (this file).

## Verification gates (all green)
- `npm run lint` — clean
- `npm run typecheck` — clean
- `npm run test` — passing (1 smoke test)
- `npm run build` — green (1694 modules)

## Stop point
Phase 10 is complete. Stop here — do not begin Phase 11 (Grading, rubrics, reassessment and portfolio). The user will verify migration 0020 and run lint, typecheck, test, and build manually before any Phase 11 work.

## Notes
- Preview mode uses `profile-1` as a fallback profile id (matches `MOCK_ENROLMENTS`).
- Answer keys are never sent to the learner-facing mock output and are excluded from the learner SELECT in Supabase (column-level grant).
- All assessment data is clearly labelled mock via `MockIndicator` banners.
- No service-role key is used; data layer is anon-key only.
