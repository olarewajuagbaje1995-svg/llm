# IDPPAG Academy — Product and Technical Decisions

## Decisions made (Phase 0)

| # | Decision | Rationale | Status |
|---|---|---|---|
| 1 | Stack: React + TypeScript + Vite + Tailwind CSS | Matches spec architecture direction and React docs recommendation | Proposed |
| 2 | Backend: Supabase (Auth, PostgreSQL, RLS, Storage, Edge Functions) | Matches spec architecture direction | Proposed |
| 3 | Phase 0 build is local-only, mock mode for backend | No Supabase project provisioned yet | Proposed |
| 4 | Initialise git repository before feature work | Repository currently has no version control | Proposed |

## Open product decisions (must not be invented)

These are listed in the spec (section "Product decisions to confirm before dependent implementation") and must be confirmed by the operator before dependent implementation:

1. Official logo, brand palette, and fonts.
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

## Approach to open decisions

Use documented safe temporary defaults for non-blocking UI/design work only, clearly labelled as pending approval. Do not implement irreversible academic, financial, or legal policy without operator approval. Record each decision here once made.