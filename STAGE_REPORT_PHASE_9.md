# Stage Report — Phase 9: Video playback tracking

**Date:** 2026-12-29  
**Status:** Verified  
**Scope:** Two-step implementation (schema + data layer, then UI + docs).  
**Mode:** Offline / mock preview — no Supabase backend configured; no remote or production database touched.

## Step 1 — Schema + data layer (complete, verified)

### `supabase/migrations/0019_video_playback.sql` (new)
- `public.video_playback_progress` table:
  - `id uuid PK`, `profile_id` → profiles, `lesson_id` → lessons (on delete cascade)
  - `watch_seconds int not null default 0 check (watch_seconds >= 0)`
  - `duration_seconds int not null default 0 check (duration_seconds >= 0)`
  - `completed boolean not null default false`
  - `last_watched_at timestamptz not null default now()`
  - `unique (profile_id, lesson_id)`
- Deny-by-default RLS on `video_playback_progress`:
  - Learners select/insert/update own rows only with an active enrolment for the lesson's programme/course (joins lessons → modules → courses → enrolments, `status = 'active'`, `profile_id = auth.uid()`).
  - `with check` on insert/update re-uses `profile_id = auth.uid()` (never `new.lesson_id`).
  - Staff manage all via `public.current_user_has_any_role(...)`.
- Helper RPC `public.video_playback_is_complete(p_profile_id uuid, p_lesson_id uuid)` with `set search_path = public, pg_temp`.

### `src/lib/database.ts` (edited)
Added `video_playback_progress` Row/Insert/Update table types (inside `public.Tables`) and `video_playback_is_complete` function type (inside `public.Functions`).

### `src/lib/data.ts` (edited)
Added `VideoPlaybackProgress` type alias and typed helpers:
- `getVideoPlaybackProgress(profileId, lessonId)` → `{ progress; source }`
- `recordVideoPlayback(profileId, lessonId, watchSeconds)` → `{ progress; error; source }` (checks completion via RPC, upserts progress)
- `isVideoLessonComplete(profileId, lessonId)` → `{ completed; source }` (RPC `video_playback_is_complete`)

Each uses `isSupabaseReady` → Supabase query/RPC → catch → mock fallback, returning `{ data, source }` (anon key only). Mock imports `MOCK_VIDEO_PLAYBACK`.

### `src/mock/data.ts` (edited)
Added `MOCK_VIDEO_PLAYBACK` (profile-1, lesson-1, 450s watched / 900s duration, not complete).

## Step 2 — UI + docs (complete, verified)

### `src/pages/student/CourseLessons.tsx` (rewritten)
- `useVideoPlayback(profileId, lessonId)` hook: loads existing progress, ticks watch seconds each second while the lesson is the active one being viewed, throttled 5s dirty flush, flushes on `visibilitychange`/`beforeunload`, and `markComplete()` flushes then clears.
- `LessonRow` child component: per-lesson resume indicator ("You watched Xs / Ys"), 90% completion threshold notice ("90% reached — mark complete to finish this lesson"), and a "Mark complete" button that records playback and marks the lesson complete; active lesson auto-advances to the next uncompleted lesson.
- Course-level progress bar and completed/incomplete counts preserved.
- `MockIndicator` banner ("Preview mode — playback data is mock.").

### Docs
- `docs/BUILD_STATUS.md` — Phase 9 marked VERIFIED; last-updated line bumped.
- `STAGE_REPORT_PHASE_9.md` (this file).

## Verification gates (all green)
- `npm run lint` — clean
- `npm run typecheck` — clean
- `npm run test` — passing (1 smoke test)
- `npm run build` — green (1693 modules)

## Stop point
Phase 9 is complete. Stop here — do not begin Phase 10 (Assessments and three-scenario engine). The user will verify migration 0019 and run lint, typecheck, test, and build manually before any Phase 10 work.

## Notes
- Preview mode uses `profile-1` as a fallback profile id (matches `MOCK_ENROLMENTS` / `MOCK_VIDEO_PLAYBACK`).
- All playback data is clearly labelled mock via `MockIndicator` banners.
- No service-role key is used; data layer is anon-key only.
