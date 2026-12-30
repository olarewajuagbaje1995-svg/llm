# IDPPAG Academy — Build Status

Status key: NOT STARTED / IN PROGRESS / BLOCKED / COMPLETE / VERIFIED
("Complete" = implemented; "VERIFIED" = acceptance gate passed and tests run.)

| Phase | Name | Status | Notes |
|-------|------|--------|-------|
| 0 | Repository and environment audit | COMPLETE | Audit report written; research log written; git initialised on main |
| 1 | Design system and application shell | COMPLETE | React + TS + Vite + Tailwind; Public/Student/Admin shells; UI primitives; official navy/gold palette |
| 2 | Supabase foundation, identity and authorisation | COMPLETE | Migrations 0001–0023; roles, profiles, user_roles, RLS deny-by-default; AuthProvider; role-gated guards; migration 0023 default student role + on_auth_user_created trigger |
| 3 | Public website and programme catalogue | COMPLETE | Public site (Home, Programmes, ProgrammeDetail, About, legal, auth pages); Supabase wiring with mock fallback |
| 4 | Registration, profiles, applications and enrolment foundation | COMPLETE | Auth flows, profile completion, role-gated routes, applications |
| 5 | Dynamic admin academic content builder | COMPLETE | Admin course builder (Programmes, Courses, Modules) |
| 6 | Secure media and resource management | COMPLETE | Storage buckets, signed URLs, entitlement |
| 7 | Cohorts and 30-day challenge engine | COMPLETE | Cohorts, challenges, learner check-in |
| 8 | Student learning portal and progress | COMPLETE | Student portal, enrolled courses, lesson viewer, progress |
| 9 | Video playback tracking | COMPLETE | Video progress, resume, completion |
| 10 | Assessments and three-scenario engine | COMPLETE | Scenario assessments, attempt player |
| 11 | Grading, rubrics, reassessment and portfolio | COMPLETE | Rubrics, grades, portfolio |
| 12 | Final project and human assessor workflow | COMPLETE | Final projects, reviews |
| 13 | Badges, certificate engine and public verification | NOT STARTED | Depends on 11, 12 |
| 14 | Flutterwave and finance operations | NOT STARTED | Depends on 4 |
| 15 | Notifications, analytics and institutional dashboards | NOT STARTED | Depends on 4–12 |
| 16 | Security, accessibility, performance and release readiness | NOT STARTED | Final phase |

## P0 standardisation fixes (this session)

- Fixed StudentShell sidebar/content overlap on `/student`, `/student/challenge`, `/student/support` (`overflow-x-hidden` root, `min-w-0` sidebar nav + main, responsive `md/lg/xl` left padding).
- Removed stale "Phase 1 design preview" banner text from `PreviewPage.tsx`.
- Aligned PublicShell, StudentShell, AdminShell branding and active states to official IDPPAG navy/gold palette.
- Added `outline` Button variant; switched Button primary/focus/link from `warm` to `gold`.
- Added `!supabase` guards in Home/Programmes/Apply; removed unused imports.
- PublicShell footer: aligned ShieldCheck icon from `text-amber-700` to `text-gold-700` for full brand parity (no amber remains in shells).
- StudentShell geometry: verified visible desktop sidebar, working mobile drawer, `overflow-x-hidden`, `min-w-0`, header/sidebar offsets (`pt-14` / `md:top-14`) so breadcrumbs and titles are never clipped.

## Verification (2026-12-30)

- `npx tsc --noEmit`: 0 errors (pre-existing `variant="outline"`, `supabase possibly null`, unused-import errors all resolved; no regressions introduced)
- `npm run lint`: clean (0 errors)
- `npm run build`: passes (vite production build)
- `npm test`: 1 unit test passes; 2 Playwright e2e files fail due to a PRE-EXISTING `@playwright/test` version conflict (`test.describe` in async block) — unrelated to these changes

**Last updated:** 2026-12-30
