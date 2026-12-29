# External Research Log — IDPPAG Academy

All sources below were opened and read. Sources are recorded with title, organisation, URL, date accessed, key finding, and the decision they affect.

## 1. Supabase Row Level Security

- **Source:** Supabase Docs — Row Level Security
- **URL:** https://supabase.com/docs/guides/database/row-level-security
- **Date accessed:** 2026-12-29
- **Key findings:**
  - RLS is enabled per table with `alter table ... enable row level security`. Until policies exist, no data is accessible through the API using a publishable key.
  - New public tables start with all privileges granted to `anon`, `authenticated`, and `service_role`; grants and RLS must be in the same migration.
  - Recommendation: `revoke all on table ... from anon, authenticated`, then grant back only needed privileges.
  - Write one policy per operation (`select` uses `using`, `insert` uses `with check`, `update` uses `using`+`with check`, `delete` uses `using`). Always scope with `to authenticated`.
  - `auth.uid()` returns the caller's user ID; `null` for `anon` requests. `auth.jwt()` returns the full JWT for custom claims/MFA.
  - Never add `or auth.uid() is null` — that returns every row to unauthenticated requests.
  - `security definer` functions bypass RLS; set `search_path = ''` and schema-qualify all names. `service_role` bypasses RLS — keep server-side only.
  - Views bypass RLS by default; use `with(security_invoker = true)` in Postgres 15+.
- **Decision affected:** Database/RLS design for Phase 2 and all subsequent schema work. Deny-by-default, explicit per-role policies, service-role kept server-side.

## 2. Supabase Storage

- **Source:** Supabase Docs — Storage
- **URL:** https://supabase.com/docs/guides/storage
- **Date accessed:** 2026-12-29
- **Key findings:**
  - Buckets can be public or private; private objects use time-limited signed URLs without making the bucket public.
  - Upload via REST API, S3 compatibility, or TUS resumable uploads.
  - Access control uses RLS and custom storage policies.
  - MIME types and file size are handled per object.
  - Object metadata (including original filename) is retrievable through the Storage API.
- **Decision affected:** Phase 6 secure media/resource management — private buckets + signed URLs, storage policies checking enrolment/assignment.

## 3. Supabase Edge Functions

- **Source:** Supabase Docs — Edge Functions
- **URL:** https://supabase.com/docs/guides/functions
- **Date accessed:** 2026-12-29
- **Key findings:**
  - Serverless TypeScript functions built on Deno, run at the edge.
  - Deployed via Supabase Dashboard, CLI (`supabase functions serve` for local parity), or MCP.
  - Caller authentication validated at the edge gateway using Supabase JWTs.
  - Service role key stored in Supabase project secrets, accessed via environment variables.
  - Database connections should treat Postgres as a remote, pooled service.
- **Decision affected:** Server-side privileged operations (payments, enrolment, certificates, signed URLs) in Phases 2, 5, 6, 7, 13, 14.

## 4. React project setup

- **Source:** React Docs — Build a React App from Scratch
- **URL:** https://react.dev/learn/build-a-react-app-from-scratch
- **Date accessed:** 2026-12-29
- **Key findings:**
  - Vite is the recommended build tool: `npm create vite@latest my-app -- --template react-ts`.
  - Build tools alone produce client-only SPAs; routing and data fetching must be added (React Router or TanStack Router; TanStack Query/SWR/RTK Query for data).
  - For SSR/SSG/RSC you must integrate them yourself with the router.
- **Decision affected:** Phase 1 stack selection — React + TypeScript + Vite is consistent with the spec's architecture direction.

## 5. LMS / dashboard UI references (inspiration only — not copied)

- **Source:** Canvas LMS community — Customizable Dashboard for Learners
- **URL:** https://community.instructure.com/en/instructure/discussion/665539/customizable-dashboard-for-learners-q2-2026-feature-overview
- **Date accessed:** 2026-12-29
- **Key findings:** Instructure Canvas is investing in learner-customisable dashboards — confirms that student progress, next actions and due dates are core LMS dashboard patterns.

- **Source:** Canvas LMS community — How do I customize my Dashboard as a student?
- **URL:** https://community.instructure.com/en/en/kb/articles/664424-how-do-i-customize-my-dashboard-as-a-student
- **Date accessed:** 2026-12-29
- **Key findings:** Canvas student dashboards centre on course cards, to-do items, coming-up feed and recent feedback — patterns for IDPPAG student dashboard.

- **Source:** Various LMS dashboard UI galleries (Dribbble, Figma Community, MadeGoodDesigns, Behance) — listed as visual inspiration only, not opened in detail, not copied.
- **Decision affected:** Phase 1 visual design direction — premium institutional SaaS, not a copy of any single product.

## 6. WCAG 2.2 AA accessibility

- **Source:** W3C WCAG 2.2 Quick Reference
- **URL:** https://www.w3.org/WAI/WCAG22/quickref/
- **Date accessed:** 2026-12-29
- **Key findings:**
  - 1.4.3 Contrast (Minimum): text ≥ 4.5:1; large text (18pt+/14pt+ bold) ≥ 3:1.
  - 1.4.11 Non-text Contrast: UI components/graphical objects ≥ 3:1 against adjacent colors.
  - 2.4.7 Focus Visible: keyboard-operable interfaces need a visible focus indicator.
  - 2.5.5 Target Size (Enhanced): targets ≥ 44×44 CSS px (2.5.8 Target Size Minimum is Level A).
  - 2.4.3 Focus Order: focusable components receive focus in a meaningful order.
  - 2.4.6 Headings and Labels: headings/labels describe topic or purpose.
  - 3.3.1 Error Identification: input errors detected and identified in text.
  - 3.3.2 Labels or Instructions: labels/instructions for user input.
  - 2.3.3 Animation from Interactions: motion animation can be disabled unless essential.
- **Decision affected:** Phase 1 design system — contrast ratios, focus rings, target sizes, labels, reduced motion.

## Tailwind CSS configuration

- **Source:** Tailwind CSS Docs
- **URL:** https://tailwindcss.com/docs
- **Date accessed:** 2026-12-29
- **Key findings:** `tailwind.config.js` structure (content, theme.extend, plugins), arbitrary values, how to extend colors/spacing/typography/radius without overriding defaults.
- **Decision affected:** Phase 1 Tailwind design-token setup.

## Sources NOT yet opened (planned, not claimed)

- Flutterwave official docs — required before Phase 14.
- Video provider docs — required before Phase 6.
- Certificate/PDF/QR libraries — required before Phase 13.
