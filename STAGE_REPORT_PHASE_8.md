# Stage Report — Phase 8: Student learning portal and progress

**Date:** 2026-12-29  
**Status:** Verified  
**Scope:** Two-step implementation (schema + data layer, then UI + docs).  
**Mode:** Offline / mock preview — no Supabase backend configured; no remote or production database touched.

## Step 1 — Schema + data layer (complete, verified)

### `supabase/migrations/0018_student_progress.sql` (new)
- `public.lesson_completions` table — one completion row per `(profile_id, lesson_id)`.
- `public.module_progress` and `public.course_progress` rollup views (per-learner progress %).
- Four fixed-`search_path` helper functions: `current_user_has_any_role`, `lesson_is_completed`, `module_progress_pct`, `course_progress_pct`.
- Deny-by-default RLS on `lesson_completions`:
  - Learners select/insert/update their own rows, gated on active enrolment in the programme owning the lesson's course.
  - Staff manage all rows via `current_user_has_any_role(...)`.

### `src/lib/database.ts` (edited)
Added `lesson_completions` Row/Insert/Update table types; `module_progress` and `course_progress` View types; function types for the four helpers. Fixed a structural brace bug where Views/Functions landed outside `public`/`Database`.

### `src/lib/data.ts` (edited)
Added typed helpers:
- `getEnrolledCourses(profileId)` → `{ courses: EnrolledCourse[]; source }`
- `getCourseLessons(courseId)` → `{ modules: Module[]; source }`
- `getLessonCompletion(profileId, lessonId)` → `{ completed; source }` (RPC `lesson_is_completed`)
- `markLessonComplete(profileId, lessonId)` → `{ completion; error; source }`
- `getModuleProgress(profileId, moduleId)` → `{ progress; source }` (RPC `module_progress_pct`)
- `getCourseProgress(profileId, courseId)` → `{ progress; source }` (RPC `course_progress_pct`)

Each uses `isSupabaseReady` → Supabase query → catch → mock fallback, returning `{ data, source }`. Mock imports updated (`MOCK_ENROLMENTS`, `MOCK_COURSES`, `MOCK_MODULES`, `MOCK_LESSON_COMPLETIONS`).

### `src/mock/data.ts` (edited)
Added `MOCK_MODULES` (3), `MOCK_LESSONS` (4), `MOCK_COURSES` (2), plus existing `MOCK_ENROLMENTS` and `MOCK_LESSON_COMPLETIONS` (profile-1 → lesson-1 completed).

## Step 2 — UI + docs (complete, verified)

### New pages
- `src/pages/student/Courses.tsx` — enrolled courses list with progress bars; link to lessons viewer.
- `src/pages/student/CourseLessons.tsx` — module-by-module lesson viewer with "Mark complete" gating via `getLessonCompletion`/`markLessonComplete`; course-level progress bar.
- `src/pages/student/Overview.tsx` (rewritten) — Dashboard with enrolled-count / completed-count / overall-progress stat cards and course list.

### Navigation + routes
- Added "My Courses" nav item (`/student/courses`) to `src/components/shells/StudentShell.tsx` (new `Library` icon).
- Added routes `/student/courses` and `/student/courses/:courseId/lessons` in `src/App.tsx`, all under `RequireStudent`.

### Docs
- `docs/BUILD_STATUS.md` — Phase 8 marked VERIFIED; last-updated line bumped.
- `STAGE_REPORT_PHASE_8.md` (this file).

## Verification gates (all green)
- `npm run lint` — clean
- `npm run typecheck` — clean
- `npm run test` — passing (1 smoke test)
- `npm run build` — green (1691 modules)

## Stop point
Phase 8 is complete. Stop here — do not begin Phase 9 (Video playback tracking). The user will verify migration 0018 and run the gates manually before any Phase 9 work.

## Notes
- Preview mode uses `profile-1` as a fallback profile id (matches `MOCK_ENROLMENTS`).
- `RequireStudent` redirects to `/login` when unauthenticated; in preview mode (no auth session) student routes fall back to mock data via the data layer.
- All student data is clearly labelled mock via `MockIndicator` banners.
