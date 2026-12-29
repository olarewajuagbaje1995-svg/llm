# Phase 0 Audit Report — IDPPAG Academy / IDPPAG LEARN

## Executive summary (plain language)

This repository is effectively empty for the IDPPAG Academy project. It contains only the master build specification (`IDPPAG_MASTER_BUILD_SPEC.md`) and a tiny Claude settings file. There is no application code, no package manager configuration, no Supabase project configuration, no database schema, no migrations, no RLS policies, no storage buckets, no tests, and no git history. Nothing has been built yet.

No Supabase project has been configured. That is expected at this stage and must not block progress — we can build the frontend locally in mock mode, write migrations and security policies as files, and connect to a live Supabase project once one is provisioned.

Internet access is available, so the mandatory external research was completed (see `docs/RESEARCH_LOG.md`).

## Actual stack

| Layer | Status | Detail |
|---|---|---|
| Language/runtime | Not present | Node.js v24.21.0 and npm v11.19.0 are installed on the machine, but the project has no `package.json`. |
| Framework | Not present | No React/TypeScript/Vite/Next.js project exists. Spec suggests React + TypeScript + Vite + Tailwind CSS. |
| Package manager | Not present | No `package.json`, `pnpm-lock.yaml`, `yarn.lock`, or `bun.lockb`. |
| Styling | Not present | No Tailwind or CSS framework configured. |
| Backend | Not present | No Supabase project linked. The Supabase CLI is not installed on this machine. |
| Database | Not present | No migrations, schema, types, or RLS policies exist. |
| Auth | Not present | No Supabase Auth configuration. |
| Storage | Not present | No buckets or storage policies. |
| Edge Functions | Not present | None written or deployed. |
| Payments (Flutterwave) | Not present | No integration code or keys. |
| Git | Not initialised | `git status` reports "not a git repository". No commits or history. |

## Repository map

```
C:\dev\IDPPAG LLM\
├── IDPPAG_MASTER_BUILD_SPEC.md   (70.8 KB — the single source of truth / master spec)
└── .claude\
    └── settings.local.json       (permissions allowlist: only Bash(rtk ls *) allowed)
```

There is one hidden settings file that grants a narrow permission (`rtk ls *`). No source code exists yet.

## Existing features

None. This is a greenfield build. No pages, components, APIs, or database tables exist.

## Supabase configuration

- **Supabase project:** None provisioned / not linked.
- **Supabase CLI:** Not installed (`which supabase` → not found).
- **Migrations:** None.
- **Database schema/types:** None.
- **RLS policies:** None.
- **Storage buckets/policies:** None.
- **Edge Functions:** None.

Because no Supabase project exists, no migrations have been applied and no remote features have been tested. All backend work in Phase 0–1 will be authored as local files and clearly labelled as mock mode until a Supabase project is connected and tested.

## Baseline test results

No test runner, test framework, or test files exist. Nothing to run. `docs/TESTING.md` will define the test strategy in Phase 0/1.

## External research performed

All sources were opened and read. Recorded in `docs/RESEARCH_LOG.md`:

1. **Supabase RLS** (supabase.com/docs/guides/database/row-level-security) — enable per table, deny-by-default via `revoke all` + selective grants, one policy per operation, `auth.uid()`/`auth.jwt()`, security definer `search_path` rules, `service_role` kept server-side.
2. **Supabase Storage** (supabase.com/docs/guides/storage) — public vs private buckets, time-limited signed URLs, REST/S3/TUS uploads, storage policies, per-object MIME/size, metadata incl. original filename.
3. **Supabase Edge Functions** (supabase.com/docs/guides/functions) — Deno serverless functions, JWT auth at edge gateway, service role key in project secrets.
4. **React project setup** (react.dev/learn/build-a-react-app-from-scratch) — Vite recommended, SPAs need router + data fetching added separately.
5. **LMS/dashboard references** — Instructure Canvas community discussions on learner dashboards (course cards, to-do, coming-up feed, recent feedback) as interaction-pattern inspiration only; not copied.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| No Supabase project provisioned | Backend features cannot be tested live yet | Build local app + migrations in mock mode; connect and test once provisioned |
| No Supabase CLI installed | Can't run local Supabase or Edge Functions locally | Install CLI when ready, or author migration files to apply via Dashboard/SQL editor |
| No git repository | No version history, no safe rollback via git | Initialise git and commit the baseline before writing feature code |
| Empty docs | No architecture, decisions, testing, database, security docs yet | Create `docs/` files in Phase 0 as required by the spec |
| Product decisions pending | Brand palette, programme/course model, payment granularity, email provider, etc. | Record as open questions in `docs/DECISIONS.md`; use safe temporary defaults for UI work only |
| No payment/video/email provider researched yet | Flutterwave, video hosting, PDF/QR, email provider not verified | Planned research before Phases 13–14; do not claim integrations work until tested |

## Missing information / product decisions needed

These must not be invented (per spec section G/product decisions list):

1. Official logo, brand palette, and fonts (temporary palette allowed if clearly labelled).
2. Whether "programme" and "course" are distinct catalogue levels.
3. Whether payment is per programme, course, cohort, or invoice.
4. Whether students can enrol in multiple programmes simultaneously.
5. Cohort timezone; calendar days vs working days for deadlines.
6. Whether all modules require scenarios or only designated assessed modules.
7. Whether the 90% video threshold is universal or lesson-configurable.
8. Exact reassessment limits and appeal workflow.
9. Badge criteria and whether badges are mandatory for graduation.
10. Certificate wording, signatories, and public verification fields.
11. Video hosting provider and file-size limits.
12. Transactional email provider and notification channels.
13. Refund, access suspension, and cancellation policy.
14. Retention periods and privacy/legal policy approval.

## Proposed next steps

1. Initialise a git repository and commit the empty baseline (spec + settings) so all future work is versioned and reviewable.
2. Create the required docs files: `ARCHITECTURE.md`, `DECISIONS.md`, `TESTING.md`, `BUILD_STATUS.md`, `DATABASE.md`, `SECURITY_REVIEW.md`, `DEPLOYMENT.md`.
3. Select and scaffold the Phase 1 stack: React + TypeScript + Vite + Tailwind CSS.
4. Research remaining provider docs (Flutterwave, video, email, PDF/QR, WCAG 2.2 AA) as their phases approach.
5. Ask the operator to confirm the pending product decisions before implementing irreversible academic/financial/legal policy.

Nothing has been installed, changed, deployed, or destroyed during this audit. All existing work (the spec and settings file) is preserved.