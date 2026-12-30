# IDPPAG Academy — Route Inventory

Source of truth: `src/App.tsx` (React Router v6, `BrowserRouter`, wrapped in `AuthProvider`).

## Route guards

| Guard | Behaviour |
|-------|-----------|
| `RequireAuth` | signed in required; fallback `/login` |
| `RequireRole(roles)` | must hold one of role codes; unauthenticated → `/login` (with `from` state); wrong role → fallback |
| `RequireStudent` | alias for `roles={['student']}`; fallback `/unauthorized` |
| `RequireStaff` | staff roles; fallback `/unauthorized` |
| `RequireAdmin` | `super_administrator` / `registrar`; fallback `/unauthorized` |
| `GuestOnly` | redirects authenticated users away (staff → `/admin`, others → `/student`) |

## Public routes (shell: `PublicShell`, path `/`)

| Path | Element | Guard |
|------|---------|-------|
| `/` | Home | — |
| `about` | About | — |
| `programmes` | Programmes | — |
| `programmes/:slug` | ProgrammeDetail | — |
| `how-it-works` | HowItWorks | — |
| `admissions` | Admissions | — |
| `faculty` | Faculty | — |
| `resources` | Resources | — |
| `career-centre` | CareerCentre | — |
| `verify-certificate` | VerifyCertificate | — |
| `privacy-notice` | PrivacyNotice | — |
| `cookie-notice` | CookieNotice | — |
| `terms` | Terms | — |
| `refund-policy` | RefundPolicy | — |
| `faqs` | FAQs | — |
| `contact` | Contact | — |
| `unauthorized` | Unauthorized | — |
| `admin/login` | AdminLogin | `GuestOnly` |
| `login` | Login | `GuestOnly` |
| `register` | Register | `GuestOnly` |
| `forgot-password` | ForgotPassword | `GuestOnly` |
| `profile-completion` | ProfileCompletion | `RequireAuth` |
| `apply` | Apply | `RequireStudent` |
| `apply/:programmeId` | Apply | `RequireStudent` |

## Student routes (shell: `StudentShell`, path `student`, guard `RequireStudent fallback="/unauthorized"`)

| Path | Element |
|------|---------|
| `/student` | StudentOverview |
| `courses` | StudentCourses |
| `courses/:courseId/lessons` | StudentCourseLessons |
| `programme` | StudentProgramme |
| `challenge` | StudentChallenge |
| `learning` | StudentLearning |
| `assessments` | StudentAssessments |
| `assessments/:assessmentId/attempt` | StudentAssessmentAttempt |
| `assignments` | StudentAssignments |
| `portfolio` | StudentPortfolio |
| `grades` | StudentGrades |
| `final-project` | StudentFinalProject |
| `badges` | StudentBadges |
| `certificates` | StudentCertificates |
| `announcements` | StudentAnnouncements |
| `support` | StudentSupport |
| `payments` | StudentPayments |
| `profile` | StudentProfile |

## Admin routes (shell: `AdminShell`, path `admin`, guard `RequireStaff`)

| Path | Element |
|------|---------|
| `/admin` | AdminDashboard |
| `settings` | AdminSettings |
| `audit` | AdminAudit |
| `programmes` | AdminProgrammes |
| `courses` | AdminCourses |
| `modules` | AdminModules |
| `cohorts` | AdminCohorts |
| `challenges` | AdminChallenges |
| `assessments` | AdminAssessments |
| `scenarios` | AdminScenarios |
| `grading` | AdminGrading |
| `rubrics` | AdminRubrics |
| `enrolments` | AdminEnrolments |
| `submissions` | AdminSubmissions |
| `certificates` | AdminCertificates |
| `payments` | AdminPayments |
| `reconciliation` | AdminReconciliation |
| `final-project-reviews` | AdminFinalProjectReviews |

## Wildcard

`*` → `<Navigate to="/" replace />`

## Shells

| Shell | File | Purpose |
|-------|------|---------|
| PublicShell | `src/components/shells/PublicShell.tsx` | Public site: header, main outlet, footer |
| StudentShell | `src/components/shells/StudentShell.tsx` | Student portal: top bar, collapsible sidebar drawer, main content |
| AdminShell | `src/components/shells/AdminShell.tsx` | Admin portal: top bar, sidebar, breadcrumbs, main content |
| PreviewPage | `src/components/shells/PreviewPage.tsx` | Placeholder stub for not-yet-built pages |

## Notes

- `AdminLogin.tsx` moved from `src/pages/public/` to `src/pages/admin/` (commit `52ad30d`).
- All student pages are fully redesigned real Supabase-backed pages (Batch 4 complete); no `PreviewPage` stubs remain in the student portal.
- All admin pages are fully redesigned real Supabase-backed pages (Batch 5 complete); no `PreviewPage` stubs remain in the admin portal.
- `MockIndicator`/`MockBanner` render only when Supabase is not configured; with the live Supabase project connected they are hidden.
- No broken links or duplicate route paths detected in `App.tsx`.
- **Staff routes:** There are no separate `/staff/*` routes, pages, or a StaffShell in the codebase. Staff users access the admin portal via `/admin/*`, gated by `RequireStaff` (roles: `super_administrator`, `registrar`, `academic_director`, `programme_coordinator`, `student_support_officer`). If a distinct `/staff/` portal is required, it must be created as new work (shell, routes, pages) — it does not currently exist.

## Redesign status (Batch 5 complete)

All 19 admin pages have been visually redesigned with `PageLayout` + `PageHeader` primitives, Tailwind config classes (navy/gold palette) replacing inline hex colors, `animate-slide-up` instead of per-page `@keyframes`, and action buttons moved into `PageHeader.actions`. All Supabase data calls and business logic preserved; routes unchanged.
