# IDPPAG Academy — Baseline

Date: 2026-12-30

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 18 + TypeScript (strict) |
| Build tool | Vite 5 |
| Styling | Tailwind CSS |
| Router | react-router-dom 6 (BrowserRouter) |
| Backend / BaaS | Supabase (Auth, PostgreSQL, RLS) |
| Authentication | Supabase Auth + `current_user_role_codes()` RPC |
| Authorisation | Role-based route guards (RequireStudent/RequireStaff/RequireAdmin) + PostgreSQL RLS, deny-by-default |
| Data access | `src/lib/data.ts` (Supabase queries with labelled mock fallback) |
| Database types | `src/lib/database.ts` (hand-written draft) |

## Immutable constraints

- Routes in `src/App.tsx` — MUST NOT change
- Supabase migrations / table schemas — MUST NOT change
- Auth / RLS logic — MUST NOT change
- Brand colors: Navy `#101D35` (`navy-900`), Gold `#C6A34A` (`gold-500`) — MUST NOT change
- Real data only — do not replace live data with mocks; only clearly labelled fallback/empty states
- No deployment, no `.env`/secrets changes

## Route groups

| Group | Path | Shell | Guard |
|-------|------|-------|-------|
| Public | `/` | `PublicShell` | — |
| Student | `/student` | `StudentShell` | `RequireStudent` fallback `/unauthorized` |
| Admin | `/admin` | `AdminShell` | `RequireStaff` |
| Wildcard | `*` | — | → `/` |

## Design tokens

| Token | Tailwind | Value | Usage |
|-------|----------|-------|-------|
| Navy 900 | `navy-900` | `#101D35` | Primary brand, headers, active states |
| Navy 800 | `navy-800` | `#263750` | Secondary navy, hover surfaces |
| Gold 500 | `gold-500` | `#C6A34A` | Primary accent, buttons |
| Gold 600/700 | `gold-600` / `gold-700` | `#9E822E` / `#7A621A` | Accent hover, active text |
| Gold 50/100 | `gold-50` / `gold-100` | `#FBF9F1` / `#F7EFD9` | Active nav backgrounds, subtle highlights |
| Background | `background` | `#F7F8FA` | Page backgrounds |

## Layout primitives (`src/components/layouts/`)

- `PageLayout` — `min-w-0 overflow-x-hidden bg-background px-5 py-6 text-slate-900 sm:px-8 sm:py-7`, max-w-6xl container
- `PageHeader` — eyebrow (`text-warm-600`), title (`text-navy-900`, string only), description (`text-slate-600`), actions
- `StatCard` — label/value/caption/icon/variant; variants `default`/`accent`/`outline`; NO children field
- `SectionHeading`, `FilterBar`, `StatusBadge`

## UI primitives (`src/components/ui/`)

Button, Badge, Alert, Card, Tabs, Dialog, Dropdown, Table, Pagination, Input/Select/Textarea, MockIndicator, EmptyState, Skeleton, SEO

## Verification gates (current baseline)

- `npx tsc --noEmit`: 0 errors
- `npm run lint`: 0 errors, 0 warnings
- `npm run build`: Vite production build succeeds
- `npm test`: 1 vitest unit test passes; 2 Playwright e2e files fail due to a PRE-EXISTING `@playwright/test` version conflict (unrelated to code changes)

## Redesign completion (all batches)

| Batch | Scope | Status |
|-------|-------|--------|
| 1 | Design system + layout primitives | COMPLETE |
| 2 | Shells (Public/Student/Admin/PreviewPage) | COMPLETE |
| 3 | Public pages (~23) | COMPLETE |
| 4 | Student pages (~18) | COMPLETE |
| 5 | Admin pages (19) | COMPLETE |
| 6 | Documentation | COMPLETE |
