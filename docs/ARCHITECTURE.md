# IDPPAG Academy — Architecture

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript |
| Build tool | Vite 5 |
| Styling | Tailwind CSS |
| Router | react-router-dom 6 (BrowserRouter) |
| Backend / BaaS | Supabase (Auth, PostgreSQL, RLS) |
| Authentication | Supabase Auth + `current_user_role_codes()` RPC |
| Authorisation | Role-based route guards (RequireStudent/RequireStaff/RequireAdmin) + PostgreSQL RLS, deny-by-default |
| UI primitives | `src/components/ui/` (Button, Badge, Card, Tabs, Dialog, Dropdown, Table, Pagination, Input, etc.) |
| Data access | `src/lib/data.ts` (Supabase queries with labelled mock fallback) |
| Database types | `src/lib/database.ts` (hand-written draft, not generated from a live project) |
| Payments | Flutterwave (planned, not implemented) |
| File storage | Supabase Storage (buckets defined in migrations; signed URLs) |
| E2E | Playwright 1.66 |

## Route structure

Three route groups in `src/App.tsx`:

- **Public** (`/`) — `PublicShell`: home, programmes, about, admissions, legal pages, login/register, `/unauthorized`.
- **Student** (`/student`) — `RequireStudent` + `StudentShell`: overview, courses, challenge, assessments, portfolio, grades, support, profile, etc.
- **Admin** (`/admin`) — `RequireStaff` + `AdminShell`: dashboard, programmes, courses, modules, cohorts, challenges, assessments, grading, rubrics, enrolments, payments, etc.
- Wildcard `*` → `/`.

## Auth & RBAC

- `AuthProvider` manages Supabase session; `roleCache` Map deduplicates `current_user_role_codes()` RPC calls per user id.
- `roleError` surfaces RPC failures; `refreshUser()` re-checks roles.
- Migration `0023_auth_user_default_profile_and_role.sql` seeds roles, creates `ensure_profile_for_user()` helper and `on_auth_user_created` trigger assigning the default `student` role, plus backfill SQL.
- Guards split unauthenticated (`/login` with `from`) from wrong-role (`/unauthorized`) to avoid redirect loops.

## Design system

Official IDPPAG palette: navy `#101D35`, gold `#C6A34A`, background `#F7F8FA`. Institutional clean layout; no excessive gradients/glassmorphism; no invented accreditations. See `docs/DESIGN_SYSTEM.md`.

## Security baseline

- RLS enabled on exposed tables; deny-by-default.
- Service-role key kept server-side only.
- Private storage buckets with signed URLs.
- Audit logs for grade changes, publishing, payments, certificate issuance.

## Live-data rule

Preserve working Supabase auth/RBAC/RLS and live Supabase queries. Do NOT replace live wiring with mocks; only clearly labelled fallback/empty states when no records exist.
