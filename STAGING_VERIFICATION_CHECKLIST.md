# Staging Verification Checklist — IDPPAG Academy

**Project:** IDPPAG Academy (React 18 + TS + Vite + Tailwind)
**Supabase project:** `fvvwiuxgxrqhcarmymyj`
**Mode:** Offline / mock preview — no remote or production database provisioned or altered.
**Last updated:** 2026-12-29 (Phase 12 verified)

---

## 1. Required Vercel environment variables

Set these exactly in the Vercel project settings (Settings → Environment Variables), for both **Preview** and **Production**:

| Variable | Value | Required? | Notes |
|---|---|---|---|
| `VITE_SUPABASE_URL` | `https://fvvwiuxgxrqhcarmymyj.supabase.co` | Yes | Must be a real Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Real anon key (starts with `eyJ...`, role `anon`) | Yes | Anon key **only** — never service_role |

**Do not set** `VITE_SUPABASE_SERVICE_ROLE_KEY` or any service-role key on the client. The Supabase client reads `VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY` only (`src/lib/supabase.ts`); `isSupabaseReady = Boolean(url && anonKey)`, and falls back to mock data when not configured.

## 2. `.env.local` placeholder key (must fix before linking Supabase)

`/C:/dev/IDPPAG LLM/.env.local` currently contains a placeholder anon key `YOUR_SUPABASE_ANON_KEY` that is **truthy**, which makes `isSupabaseReady = true` and causes live queries to fail (silently stuck loading → blank page).

**Fix:** Replace `YOUR_SUPABASE_ANON_KEY` with the real anon key from the Supabase project, **or** remove the key line entirely so `isSupabaseReady = false` and mock preview mode activates.

Both `.env` and `.env.local` are already gitignored (`.gitignore` lines 28–30), so they will not be committed.

## 3. Supabase Auth redirect URL steps

In the Supabase project dashboard (**Authentication → URL Configuration**), add these redirect URLs:

**Site URL**
- `https://<your-vercel-app>.vercel.app` (production)
- `https://<your-vercel-app>-git-<branch>.vercel.app` (each preview branch, if applicable)

**Redirect URLs** (comma-separated / one per line)
- `https://<your-vercel-app>.vercel.app/auth/reset` — password reset callback (`AuthProvider.resetPassword` uses `${window.location.origin}/auth/reset`)
- `https://<your-vercel-app>.vercel.app/login`
- `https://<your-vercel-app>.vercel.app/register`

For local development, also allow `http://localhost:5173/*` if you run the Vite dev server against the real Supabase project.

## 4. Blank-page fallbacks (already fixed in code)

- `src/pages/public/Home.tsx` — `getProgrammes()` now has a `.catch` that sets an `error` state and `setLoading(false)`, so a failed query renders an error banner instead of a stuck blank skeleton.
- `src/pages/public/Programmes.tsx` — same error-handling fix applied.
- Both pages render `MockIndicator` banners in preview/mock mode so preview state is visible.

## 5. RPC / schema alignment (verified against migration 0022; migrations NOT modified)

| RPC | Stability | Role | Matches 0022 |
|---|---|---|---|
| `submit_final_project(p_project_id)` | volatile | learner | Yes |
| `assign_reviewer(p_project_id, p_reviewer_id)` | volatile | staff | Yes |
| `record_project_review(p_project_id, p_criteria_scores, p_overall_score, p_comments)` | volatile | staff | Yes |
| `is_final_project_submitted(p_profile_id)` | stable | staff/learner | Yes |

All use `set search_path = public, pg_temp`. No `new.<col>` in any `WITH CHECK` policy. Deny-by-default RLS on `final_projects` and `final_project_reviews`. Roles table uses `code`/`label`, consistent with `current_user_has_any_role`.

## 6. Safe URL handling

`src/pages/student/FinalProject.tsx` and `src/pages/admin/FinalProjectReviews.tsx` validate submission links with `isHttpUrl()` before rendering as `target="_blank" rel="noopener noreferrer"` anchors. Invalid/missing links render as plain text or disable the submit button.

## 7. Exact files changed (staging audit + Phase 11–12)

**Staging audit (this session):**
- `src/pages/public/Home.tsx` — error state + `.catch` on `getProgrammes()`
- `src/pages/public/Programmes.tsx` — error state + `.catch` on `getProgrammes()`

**Phase 11 (prior, verified):**
- `supabase/migrations/0021_*.sql` — grading/rubrics/portfolio schema
- `src/lib/database.ts` — Row/Insert/Update types
- `src/lib/data.ts` — typed helpers
- `src/mock/data.ts` — mock data
- `src/pages/student/Portfolio.tsx`, `src/pages/student/Grades.tsx`
- `src/pages/admin/Grading.tsx`, `src/pages/admin/Rubrics.tsx`

**Phase 12 (prior, verified):**
- `supabase/migrations/0022_final_projects.sql` (NEW)
- `src/lib/database.ts`, `src/lib/data.ts`, `src/mock/data.ts`
- `src/pages/student/FinalProject.tsx` (rewritten)
- `src/pages/admin/FinalProjectReviews.tsx` (NEW)
- `src/App.tsx` — route `/admin/final-project-reviews` under `RequireStaff`; `/student/final-project` already present under `RequireStudent`
- `docs/BUILD_STATUS.md`, `STAGE_REPORT_PHASE_11.md`, `STAGE_REPORT_PHASE_12.md` (NEW)

## 8. Gates (all green, re-run after Home/Programmes edits)

| Gate | Command | Result |
|---|---|---|
| Lint | `npm run lint` | clean |
| Typecheck | `npm run typecheck` | clean |
| Test | `npm run test` | 1 passing |
| Build | `npm run build` | green (dist built) |

## 9. Staging gap: vercel.json missing (recommendation)

There is **no `vercel.json`** in the project root. Vercel's Vite integration handles SPA routing automatically in most cases, but if you hit 404s on deep-route refreshes (e.g. refreshing `/student/final-project` or `/admin/final-project-reviews`), add a `vercel.json` SPA rewrite:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

This is optional — add it only if deep-route refresh 404s appear on staging/production.

---

## Summary

The app is lint-clean, typecheck-clean, 1 test passing, and builds green. The remaining items before linking Supabase to staging are **operational**, not code changes:

1. Replace/remove the placeholder `VITE_SUPABASE_ANON_KEY` in `.env.local`.
2. Set `VITE_SUPABASE_URL` + real `VITE_SUPABASE_ANON_KEY` in Vercel (no service_role).
3. Add the Auth redirect URLs in the Supabase dashboard.
4. Optionally add `vercel.json` if deep-route refreshes 404.

No migrations were modified. No service-role key is used anywhere on the client.
