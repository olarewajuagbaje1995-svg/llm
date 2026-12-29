# STAGE REPORT — Phase 7: Cohorts and 30-day challenge engine

**Date:** 2026-12-29  
**Status:** VERIFIED — ready for Phase 8 approval  
**Mode:** Offline / mock (no remote Supabase provisioned or modified)

## What was done

### Database layer (migration 0017, already present)
- `supabase/migrations/0017_create_challenges.sql` — forward-only, authored locally:
  - `cohorts.schedule_json` (jsonb) and `cohorts.capacity_checked` (boolean) extensions
  - `public.challenges` — 30-day challenge definitions tied to a programme/cohort
  - `public.challenge_tasks` — daily prompts (day 1–30), unique `(challenge_id, day_number)`
  - `public.learner_challenge_progress` — learner check-ins scoped to active enrolments, unique `(enrolment_id, task_id)`
  - Deny-by-default RLS on all three tables; public read only for active challenges of published programmes; staff manage all; learners manage own progress for active enrolments
  - Non-recursive helper functions with fixed `search_path = public, pg_temp`: `challenge_is_active(challenge_id)`, `learner_can_check_in(enrolment_id, task_id)`, `enrolment_has_active_challenge(enrolment_id)`
- `src/lib/database.ts` — Row/Insert/Update types for `cohorts`, `challenges`, `challenge_tasks`, `learner_challenge_progress`; RPC helper function types (`challenge_is_active`, `learner_can_check_in`, `enrolment_has_active_challenge`) (syntax fixes applied so the file compiles)

### Typed data-access layer (`src/lib/data.ts`)
- Cohorts: `getCohorts`, `createCohort`, `updateCohort`, `deleteCohort`
- Challenges: `getChallenges`, `getChallenge`, `createChallenge`, `updateChallenge`, `deleteChallenge`
- Challenge tasks: `getChallengeTasks`, `createChallengeTask`, `updateChallengeTask`, `deleteChallengeTask`
- Learner progress / check-ins: `getLearnerChallengeProgress`, `checkInChallengeTask`
- All functions follow the Supabase-when-ready / mock-fallback pattern, returning `{ data, source: { kind: 'supabase' | 'mock' } }`
- `checkInChallengeTask` is enrolment-gated via the `learner_can_check_in` RPC (active enrolment + active challenge) and upserts on `(enrolment_id, task_id)`
- Mock data in `src/mock/data.ts`: `MOCK_CHALLENGES` (2), `MOCK_CHALLENGE_TASKS` (5), `MOCK_LEARNER_CHALLENGE_PROGRESS` (2); `Challenges` nav item added to `MOCK_ADMIN_NAV` Assessment group

### Admin UI (`/admin/*`, role-gated by `RequireStaff`)
- `src/pages/admin/Cohorts.tsx` — cohort CRUD: name, slug, programme, start/end dates, capacity, status (open/closed/archived), schedule JSON; archive/reopen
- `src/pages/admin/Challenges.tsx` — challenge CRUD + nested daily task management: title, description, programme/cohort, duration, status, dates; tasks with day number, title, prompt, type, due offset; activate/archive

### Student UI (`/student`, role-gated by `RequireStudent`)
- `src/pages/student/Challenge.tsx` — enrolment-gated learner check-in view: active challenge for the learner's enrolment, daily tasks with completion status, per-task "Check in" button gated by `learner_can_check_in`

### Routing
- `/admin/challenges` wired into `src/App.tsx` under `/admin` (`RequireStaff` guard); `/admin/cohorts` and `/student/challenge` already routed
- `Calendar` icon already present in `AdminShell` ICONS map; nav entries render correctly

### Documentation
- `docs/BUILD_STATUS.md`: Phase 7 marked VERIFIED; "Last updated" advanced to 2026-12-29
- This stage report

## Verification
- `npm run lint` (`eslint .`): PASS
- `npm run typecheck` (`tsc --noEmit`): PASS
- `npm run test` (`vitest run`): PASS (1 file, 1 test passing)
- `npm run build` (`tsc && vite build`): PASS

## Notes
- `database.ts` was not re-edited per the phase constraint; only pre-existing structural syntax fixes were applied earlier so the file compiles
- Offline/mock mode only: no Supabase URL/ANON_KEY configured, no remote/production database touched
- `schedule_json`/`capacity_checked` are referenced via type assertion in the Cohorts page since the migration adds them but `database.ts` types were not extended (per constraint)

## Next (Phase 8 — pending approval)
Student learning portal and progress (depends on Phase 2, 5, 6, 7). Stopping here for approval before beginning Phase 8.
