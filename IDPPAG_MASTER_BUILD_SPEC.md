# IDPPAG ACADEMY / IDPPAG LEARN — COMPLETE MASTER BUILD SPECIFICATION

**Single-file instruction pack for Claude Code.** This document consolidates the product specification, engineering rules and staged implementation roadmap, then adds mandatory external research, premium LMS design standards and phase-by-phase reporting requirements.

**How to use:** Place this file in the root of the existing project as `IDPPAG_MASTER_BUILD_SPEC.md` (or provide it to Claude Code as an attached/reference file). Then paste the starter prompt at the end of this document. Claude Code must read the full file before acting.

---

# PART 1 — PRODUCT SPECIFICATION (formerly README.md)

# IDPPAG Academy — Institutional Website & Learning Management System

> **Product:** IDPPAG Academy  
> **Digital learning environment:** IDPPAG LEARN  
> **Product type:** Institutional website + multi-programme Learning Management System (LMS) + academic administration platform  
> **Initial programmes:** Data Protection & Privacy; AI Governance; Cybersecurity & GRC  
> **Architecture direction:** React + TypeScript + Supabase + PostgreSQL  
> **Development workflow:** Claude Code, with incremental implementation and test gates

---

## 1. Product vision

IDPPAG Academy is a technology-enabled professional learning institution delivering practical education in Data Protection & Privacy, AI Governance, and Cybersecurity & GRC.

The platform must manage the complete student lifecycle in one connected system:

**Discover → Apply/Register → Pay → Enrol → Learn → Complete the 30-day challenge → Submit assessments → Build a portfolio → Submit final project → Human assessment → Graduate → Receive a verifiable certificate.**

This is not a static marketing website or a basic video-course site. It is a configurable academic platform with public, student, faculty, assessor, finance and institutional administration experiences.

## 2. Product surfaces

### 2.1 Public institutional website

The public website introduces the Academy, explains programmes and admissions, publishes approved resources and provides certificate verification.

Expected pages:

- Home
- About the Academy
- Programmes / Programme details
- How It Works
- Admissions
- Faculty
- Resources / Articles / Announcements
- Career Centre (can be phased)
- Verify Certificate
- FAQs
- Contact
- Student / Staff sign-in
- Privacy notice, cookie notice, terms, refund policy and academic policies

The homepage should communicate the Academy's positioning:

> **Developing Professionals. Building Digital Trust. Shaping the Future.**

Use genuine testimonials, faculty biographies, partnerships and accreditation claims only after they have been confirmed and approved.

### 2.2 IDPPAG LEARN — student portal

The student portal is the authenticated learning environment. It should show only content and records the signed-in student is entitled to access.

Core areas:

- Overview / dashboard
- My Programmes
- Course curriculum
- Modules and lessons
- Video player and learning resources
- 30-Day Challenge calendar
- Quizzes and scenario assessments
- Assignment submissions and feedback
- Professional portfolio
- Final project
- Badges
- Certificates
- Announcements
- Support
- Payment history and receipts
- Profile and account security

### 2.3 Staff and administration portal

The admin experience must be a real content and academic management system. Authorised staff should be able to create and maintain academic content without a developer changing source code.

Core areas:

- Institutional overview
- Programme management
- Course management
- Module and lesson builder
- Video and resource management
- Cohort management
- Challenge calendar and activity management
- Quiz and assessment builder
- Scenario management
- Submission and grading queues
- Rubrics and moderation
- Final project management
- Student and enrolment management
- Instructor and assessor assignments
- Badge and certificate management
- Payments and reconciliation
- Announcements and notifications
- Reports and analytics
- Roles, permissions and audit logs
- Platform settings

## 3. Academic programmes and dynamic content

The platform launches with three programmes:

1. **Data Protection & Privacy** — including Nigerian NDPA and UK GDPR topics where relevant.
2. **AI Governance** — responsible AI, governance, ethics, risk and assurance.
3. **Cybersecurity & GRC** — cybersecurity governance, information security, risk and compliance.

These are initial catalogue entries, not hard-coded system limits.

The system must support administrators creating future programmes and courses through the admin interface. The content hierarchy should support:

**Programme → Course (where used) → Module → Lesson / Learning Resource → Assessment.**

Do not assume every programme must contain exactly one course or a fixed number of modules. The academic team controls the structure through the admin interface.

Each programme or course may contain:

- Title, slug, subtitle and description
- Cover image / thumbnail
- Category and tags
- Learning objectives and outcomes
- Intended audience and entry requirements
- Duration and difficulty
- Instructor(s)
- Price and currency, where applicable
- Curriculum and module ordering
- Resources and references
- Assessment rules
- Final project brief
- Certificate configuration
- Draft, published, archived and version status

## 4. Core academic operating rules

### 4.1 Administrator-controlled course builder

Authorised administrators must be able to create, edit, preview, publish, unpublish and archive programmes, courses, modules and lessons.

Lesson content may include:

- Securely hosted video
- Rich text / lesson notes
- PDF and office documents
- Slides
- Audio
- Images
- External reference links
- Downloadable resources where permitted
- Knowledge-check questions

Store media files in Supabase Storage or an approved video provider. Store metadata and storage references in PostgreSQL. Do not store large video binaries in database rows.

Use private storage buckets for restricted academic files. Generate short-lived signed URLs after checking the student's enrolment and access rights.

### 4.2 30-day challenge

The Academy uses a fixed 30-day academic challenge for a cohort. Cohorts may have different start dates.

- The system calculates the 30-day schedule from the cohort's configured start date and timezone.
- Activities have original deadlines and statuses.
- Reminders and overdue flags are generated by trusted backend logic.
- Extensions require an authorised approval, reason, approver and revised deadline.
- Preserve the original deadline permanently; never overwrite it.
- Learning materials may remain available for revision after Day 30, subject to the enrolment access policy.
- The daily activity content is configurable by authorised staff and may differ by programme.

A suggested high-level structure is Days 1–5 foundations, 6–10 laws/principles, 11–15 practical application, 16–20 organisational implementation, 21–25 advanced practice, 26–29 portfolio/revision and Day 30 final review. This is a template, not hard-coded curriculum.

### 4.3 Video learning completion

The initial recommended completion threshold is **90% valid watch time**, configurable per lesson or course by authorised academic staff.

Track playback events and valid watched intervals on the server. Do not trust a client-side progress percentage as proof of completion.

The system should support resume position, periodic progress saving, captions/transcripts, knowledge checkpoints and access logs. It must not claim to measure attention. It measures playback activity and knowledge checks.

Prevent easy forward-skip completion. Account for seeking, tab inactivity, duplicate events and playback speed according to the configured policy. Do not promise perfect prevention of screen recording or all forms of cheating.

### 4.4 Three-scenario module assessment

Each applicable module assessment presents exactly three scenario options.

- The student sees all three options.
- The student selects **one** scenario to complete.
- Save the selection against the student's enrolment and assessment attempt.
- Once work has begun or been submitted, changing the selection requires an authorised reset with a reason and audit event.
- The student submits the selected scenario response and permitted attachments.
- An authorised assessor marks it using the published rubric.
- A failed attempt follows the configured reassessment policy.
- A passed assessment can create a portfolio item.
- Module completion also depends on all other required learning and assessment conditions.

Suggested default rubric (editable by academic administrators):

| Criterion | Weight |
|---|---:|
| Understanding of the problem | 15% |
| Technical, legal or regulatory accuracy | 20% |
| Analysis and professional judgement | 20% |
| Quality of proposed solution | 20% |
| Professional documentation | 15% |
| Presentation and clarity | 10% |
| **Total** | **100%** |

Suggested default pass mark: **70%**, configurable by assessment.

### 4.5 Final professional project and certificate gate

The final project requires qualified human assessment. The system must never approve a final project automatically using AI or a frontend-only flag.

Workflow:

1. Student meets configured prerequisites.
2. Final project becomes available.
3. Student submits the project and supporting files.
4. Submission enters an authorised assessor queue.
5. Assessor reviews, scores against the rubric and records feedback.
6. Assessor approves, rejects or requests revision.
7. The backend evaluates all certificate eligibility rules.
8. A certificate is issued only after an authorised human assessor records a passing decision and every other required condition is met.

Certificate eligibility may include:

- Valid enrolment
- Required modules completed
- Required module assessments passed
- Challenge requirements fulfilled, including valid extensions
- Required portfolio work completed
- Required badge achieved, if configured
- Final project passed by an authorised assessor
- No active academic hold that blocks graduation

Use a server-side, auditable issuance process. Certificate records must have unique serials, issue dates, status, verification token and immutable issuance history. Public verification must expose only approved certificate details.

## 5. Roles and permissions

Use least-privilege role-based access control. Suggested roles:

- Super Administrator
- Institutional Executive / CEO
- Registrar
- Academic Director
- Programme Coordinator
- Instructor
- Assessor
- Examination Officer
- Finance Officer
- Student Support Officer
- Quality Assurance Officer
- Student

Permissions must be granular and enforced by Supabase Row Level Security (RLS) and trusted server-side functions, not merely by hiding UI elements.

Examples:

- Instructors access only assigned programmes, courses, cohorts and students.
- Assessors access only assigned submissions and relevant rubric records.
- Finance staff access payment and reconciliation data but not private assessment work unless explicitly authorised.
- Registrars manage admissions and academic records within their permissions.
- Only authorised roles can issue/revoke certificates or change grades.
- Super Administrators manage platform-wide settings and staff access.

All privileged actions must be audited.

## 6. Payments and enrolment

The intended payment provider is Flutterwave.

Expected flow:

1. User creates an account and application/enrolment request.
2. User selects an available programme/course and cohort.
3. Backend creates a payment record and unique payment reference.
4. Backend initiates or prepares the payment session.
5. Flutterwave processes payment.
6. A trusted webhook and server-side transaction verification confirm the payment.
7. Verify reference, amount, currency, status and expected product.
8. Process idempotently; repeated webhook events must not create duplicate enrolments.
9. Activate the correct enrolment only after verified success.
10. Record receipt and notify the student.

Never grant paid access based only on a browser redirect or client-side success message. Never expose secret payment keys in the browser. Support pending, successful, failed, cancelled, refunded and under-review states.

## 7. Suggested technical architecture

- **Frontend:** React + TypeScript (Vite or the existing project framework; inspect before deciding)
- **UI:** Tailwind CSS and a consistent accessible component system
- **Backend:** Supabase
- **Database:** PostgreSQL
- **Authentication:** Supabase Auth
- **Authorisation:** PostgreSQL RLS, role/permission tables and secure server-side checks
- **File storage:** Supabase Storage with private buckets and signed URLs
- **Server logic:** Supabase Edge Functions or another trusted server environment
- **Payments:** Flutterwave, server-verified
- **Email:** Transactional email provider, selected during implementation
- **Video:** Supabase Storage for suitable files or a dedicated streaming provider for larger/advanced video needs
- **Certificate PDFs:** Server-side PDF generation
- **Monitoring:** Error tracking, audit logs, uptime and function monitoring

Claude Code must inspect the existing repository before selecting or changing framework versions, packages or architecture. Do not replace an existing working stack without a documented reason and explicit approval.

## 8. Database principles

Use normalised relational PostgreSQL tables with foreign keys, constraints, indexes and timestamps.

Expected domains include:

- Profiles and staff profiles
- Roles and permissions
- Programmes and courses
- Course versions / publication snapshots
- Cohorts and enrolments
- Modules, lessons and lesson resources
- Video settings and playback events
- Challenge templates, activities, student activity records and extensions
- Assessments, scenarios, questions, attempts and selections
- Submissions, submission files, rubrics, rubric criteria, grades and feedback
- Portfolio items
- Final projects and assessor decisions
- Badges and badge awards
- Certificates and verification
- Payments, invoices and refunds
- Announcements and notifications
- Audit logs and platform settings

Use UUID primary keys unless an established project convention dictates otherwise. Use `created_at` and `updated_at` where appropriate. Add unique constraints for business invariants (for example, one scenario selection per enrolment and assessment where that is the approved rule).

Use migrations for every schema change. Do not make undocumented manual production database changes. Never reset or drop production data to fix a development issue.

## 9. Security and privacy baseline

- RLS enabled on every exposed table.
- Explicit policies for SELECT, INSERT, UPDATE and DELETE.
- Deny by default; grant only what each role needs.
- Never place Supabase service-role keys or payment secrets in frontend code.
- Validate input on both client and server.
- Use private storage buckets and storage policies.
- Use signed URLs for restricted files.
- Protect privileged staff accounts with MFA where available.
- Keep audit trails for grade changes, extensions, content publishing, payment actions and certificate issuance/revocation.
- Apply rate limits and abuse protection to public endpoints.
- Define retention, export, correction and deletion workflows.
- Avoid collecting personal information that is not needed.
- Conduct security and privacy testing before launch.

## 10. Design direction

Create a premium, modern professional education platform. The design should feel like a high-quality institutional SaaS product, not a generic template.

Visual direction:

- Calm, confident institutional identity
- Clean light surfaces with strong readable contrast
- Deep navy / charcoal as a possible foundation, with a restrained warm accent (confirm official brand palette before finalising)
- Elegant typography hierarchy
- Generous spacing and consistent grid
- Refined cards with subtle borders, restrained shadows and clear states
- Professional tables, filters, charts and progress indicators
- Responsive sidebar navigation for staff and students
- Mobile-first layouts for student learning
- Accessible keyboard navigation, focus states and semantic controls
- Consistent loading, empty, error, success and disabled states
- Avoid excessive gradients, glassmorphism, decorative clutter and oversized dashboard cards

Use contemporary LMS and SaaS dashboards as inspiration for information architecture and interaction patterns, but create an original IDPPAG visual identity. Do not copy another product's branding, exact layout or assets.

All buttons and controls must have a real action. Do not leave fake links, decorative controls that look interactive, or placeholder dashboards in production paths.

## 11. Quality and acceptance principles

A feature is not complete because the page renders. It is complete only when:

- UI is implemented and responsive.
- Database migration exists and applies cleanly.
- RLS and storage policies are implemented and tested.
- Backend validation and business rules work.
- Loading, empty, error and success states exist.
- Relevant automated tests pass.
- Manual acceptance criteria pass.
- No unrelated working feature is broken.
- Documentation is updated.

Do not claim zero errors. Use repeatable checks and fix all known blocking errors before marking a phase complete.

## 12. Development sequence

Build incrementally in this order, adjusting only after repository inspection:

1. Repository audit, requirements traceability and architecture decisions
2. Design system, app shell, navigation and responsive foundations
3. Supabase project configuration, schema conventions, profiles, roles and RLS
4. Public website and dynamic programme catalogue
5. Authentication, profiles, applications and enrolment foundations
6. Admin programme/course/module/lesson builder
7. Secure media and resource uploads
8. Cohorts and 30-day challenge engine
9. Student learning portal and progress tracking
10. Video playback tracking
11. Assessment and three-scenario engine
12. Submission, grading, reassessment and portfolio
13. Final project and human assessor workflow
14. Badges, certificate generation and public verification
15. Flutterwave integration and finance operations
16. Notifications, analytics and institutional dashboards
17. Security, accessibility, performance, backup and release testing

Do not skip ahead to dependent features before their foundations are implemented and verified.

## 13. Definition of done

The platform is ready for a controlled pilot only when the critical end-to-end journey works:

- Administrator creates a programme/course/module/lesson.
- Administrator uploads a resource and configures a lesson.
- Administrator creates three scenarios and publishes the assessment.
- Administrator creates a cohort and a 30-day schedule.
- Student registers and enrols.
- Payment is verified server-side (when payment integration is enabled).
- Student sees only entitled content.
- Student completes lessons and valid learning activities.
- Student selects one scenario and submits work.
- Assessor grades the submission and records feedback.
- Passed work enters the portfolio.
- Student submits the final project.
- Qualified authorised assessor approves it.
- Backend checks all graduation conditions.
- Certificate is issued and publicly verifiable.
- Staff actions are permission-checked and audited.

---

## 14. Source of truth

This README defines the product intent. `CLAUDE.md` defines how Claude Code must work. `docs/IMPLEMENTATION_PLAN.md` defines the staged engineering tasks and verification gates.

If requirements conflict, do not silently guess. Record the conflict, identify the affected workflow and ask for a product decision before implementing an irreversible rule.


---

# PART 2 — ENGINEERING RULES (formerly CLAUDE.md)

# CLAUDE.md — IDPPAG Academy Engineering Rules

You are the lead software engineer working on **IDPPAG Academy / IDPPAG LEARN**. Build a production-minded institutional website and learning management platform using the existing repository and Supabase.

Read `README.md` and `docs/IMPLEMENTATION_PLAN.md` before changing code. These files are the product and implementation baseline.

## 1. Mission

Build a connected platform where administrators manage academic content and operations through the admin interface, while students receive a secure, coherent learning experience.

The admin must be able to create and manage programmes, courses, modules, lessons, videos, resources, challenge schedules, assessments, scenarios, projects and certificate settings without code changes.

The platform must work end-to-end. Do not build disconnected UI mockups and call them complete.

## 2. Mandatory first actions

Before coding:

1. Inspect the repository structure, package manager, framework, routes, components, styling system, tests and existing Supabase integration.
2. Inspect existing migrations, database types, generated Supabase types, Edge Functions, storage buckets and RLS policies if present.
3. Identify what already works and preserve it.
4. Read project scripts and run the existing lint, typecheck, test and build commands to establish a baseline.
5. Create or update a concise implementation status document.
6. Report the actual stack and any unknowns. Do not assume Vite, Next.js, a package manager or an existing database schema without inspection.
7. Do not overwrite, delete, reset or recreate existing data or configuration.

If credentials or Supabase project access are not available, implement local code and migration files where safe, but do not claim a migration was applied or a remote feature was tested.

## 3. Work in small verified phases

Follow `docs/IMPLEMENTATION_PLAN.md` in order.

For each phase:

1. State the objective and files/tables likely to change.
2. Inspect dependencies and current implementation.
3. Implement the smallest complete vertical slice.
4. Add or update SQL migrations, RLS, storage policies and backend logic as required.
5. Add tests for success, failure, unauthorised access and important edge cases.
6. Run formatter, lint, typecheck, tests and production build using the repository's actual scripts.
7. Fix failures caused by the changes.
8. Update documentation and the phase checklist.
9. Summarise what changed, what was verified, and what remains.

Do not start a dependent phase while the current phase has unresolved blocking errors. Do not claim “no errors” unless the relevant checks were actually run and passed.

## 4. Protect existing work

- Never delete or replace existing features just to simplify implementation.
- Do not perform broad refactors unrelated to the current phase.
- Do not change framework or major dependency versions without a clear reason and approval.
- Do not reset Supabase, drop tables, truncate data or remove policies as a shortcut.
- Never edit an already-applied migration in a way that assumes production will replay it. Add a new forward migration.
- Before modifying an existing schema, inspect dependencies and migration history.
- Keep changes focused and reviewable.

## 5. Architecture and code quality

- Use the repository's established framework and conventions.
- Prefer TypeScript and strict typing where the project supports it.
- Keep components small, composable and accessible.
- Separate presentation, data access, validation and business rules.
- Use a typed data-access layer; avoid scattering raw database calls through UI components.
- Avoid duplicated business logic between pages.
- Use shared form components and schema-based validation where suitable.
- Use server-side functions for privileged or secret-bearing operations.
- Do not put service-role keys, payment secrets or private credentials in browser code.
- Do not hard-code the three initial programmes as the only possible programmes.
- Do not hard-code course modules or lessons in frontend arrays once database-backed content management exists.

## 6. Supabase and PostgreSQL rules

### Schema and migrations

- Every schema change must be represented by a numbered, timestamped or otherwise consistently named SQL migration following repository convention.
- Use foreign keys, check constraints, unique constraints and indexes for important invariants.
- Use UUID identifiers unless the existing schema has a justified convention.
- Include timestamps and appropriate status fields.
- Use transactions where supported and appropriate.
- Make migrations safe, deterministic and forward-only.
- Add seed data only for explicitly approved development/demo data; never seed fabricated real students, payments, testimonials or credentials into production.
- Regenerate and commit database types when the project uses generated Supabase types.

### Row Level Security

- Enable RLS on every table exposed through Supabase APIs.
- Start from deny-by-default policies.
- Write explicit policies for each required operation.
- Check ownership, enrolment, assignment and staff scope in the database/backend.
- Never rely on hiding a button or route as authorisation.
- Avoid recursive RLS policies. Use carefully designed helper functions with correct privileges and `search_path`.
- Do not grant broad access to `authenticated` just to make the UI work.
- Test as anonymous, student, instructor, assessor, finance officer, registrar and super administrator where relevant.
- Ensure students cannot read another student's submissions, grades, payment records or private profile data.
- Ensure instructors and assessors see only assigned scopes.
- Ensure finance permissions do not automatically grant academic access.

### Storage

- Use private buckets for student submissions, restricted course resources and certificate source files.
- Define storage object policies that check enrolment/assignment/role.
- Validate file type, size and ownership on the server.
- Use random object names and retain original filenames as metadata.
- Use short-lived signed URLs for protected downloads.
- Do not expose private bucket URLs as public links.
- Do not store large binary media in PostgreSQL.

### Server-side operations

Use Edge Functions or a trusted backend for:
- Payment verification and webhook handling
- Enrolment activation
- Signed media URL issuance
- Video progress validation
- Deadline/extension operations
- Grade and assessment transitions
- Certificate eligibility and issuance
- Privileged notifications

Validate caller identity, permissions and payloads in every privileged operation. Make webhook and issuance operations idempotent.

## 7. Dynamic academic content requirements

Build the content hierarchy as data, not static UI:

**Programme → Course → Module → Lesson → Resources / Assessments**

An authorised administrator must be able to:

- Create, edit, preview, publish, unpublish and archive content.
- Reorder modules and lessons.
- Add rich text, videos, PDFs, documents, slides, audio and external references.
- Configure lesson completion rules.
- Assign instructors.
- Configure course access and cohort availability.
- Manage drafts and published versions.

Publishing must validate required fields and content. Students must not see drafts, archived content or content outside their enrolment scope.

Preserve historical academic records. Updating a course must not silently rewrite the exact content/version associated with an existing student's assessment. Use versioning or publication snapshots where required.

## 8. Academic rules that must not be weakened

### 30-day challenge

- Cohort has an explicit start date, timezone and 30-day schedule.
- Original activity deadline is immutable once assigned.
- Approved extensions create a separate extension record with reason, approver, approval time and revised deadline.
- Overdue status is calculated consistently by trusted backend logic.
- Reminders must not create duplicate notifications.
- Do not assume every programme has identical daily activities.

### Video completion

- Initial default: 90% valid watch time, configurable by authorised staff.
- Never trust a client-reported percentage alone.
- Record validated playback intervals/events and reject implausible jumps or duplicate events.
- Support resume and legitimate seeking according to configured policy.
- Do not claim to detect attention or guarantee prevention of screen recording.

### Three-scenario assessment

- Each configured module assessment has exactly three active scenario options at publication time.
- Student selects exactly one scenario for an attempt.
- Enforce the rule in the database/backend, not only the UI.
- Selection is locked after work begins/submission unless an authorised reset is recorded.
- Save submission versions, timestamps, assessor, rubric scores, feedback and outcomes.
- Passed work can create a portfolio item idempotently.
- Reassessment rules must be explicit and auditable.

### Final project and certificate

- Final project approval requires a human assessor with the correct permission and assignment.
- AI may assist with administrative drafting only if explicitly approved; it must not silently make the final academic decision.
- Certificate issuance is server-side and idempotent.
- Check all configured completion requirements before issuance.
- Record the assessor, decision, rubric, issue date, serial and verification token.
- Revocation/replacement must preserve history.
- Public verification exposes only approved minimal data.

## 9. UI and visual design requirements

Build an original, premium IDPPAG visual identity.

Design principles:
- Professional institutional SaaS, not a generic course template.
- Clear hierarchy and consistent spacing.
- Restrained palette; confirm official brand colours/assets before finalising.
- Elegant typography and strong contrast.
- Sleek cards with subtle borders and shadows, not excessive decoration.
- Consistent buttons, forms, tables, tabs, dialogs, badges and status indicators.
- Responsive admin sidebar and mobile navigation.
- Student experience optimised for mobile.
- Accessible labels, keyboard interaction, focus indicators and semantic HTML.
- Thoughtful empty, loading, error, success and disabled states.
- Useful filters, search, pagination and bulk actions where justified.
- Avoid fake data in live dashboards. Use clearly labelled demo data only in demo mode.

Use contemporary LMS and SaaS dashboard products as inspiration for interaction patterns. Do not copy their exact branding, proprietary assets or layouts. Build a coherent design system before creating many screens.

Every visible interactive control must have a working action or be clearly disabled with an explanation. No dead buttons, fake links or placeholder click handlers.

## 10. Forms and data integrity

- Validate on client for usability and on server for security.
- Show field-level errors and preserve user input after recoverable failures.
- Prevent duplicate submissions and double-click operations.
- Use optimistic updates only when rollback and error handling are implemented.
- Use explicit confirmation for destructive or irreversible actions.
- Prefer archive/soft-delete for academic content linked to student records.
- Keep audit records for privileged edits.

## 11. Testing expectations

For every feature, test:
- Normal success path
- Invalid input
- Network/backend failure
- Unauthenticated access
- Authenticated but unauthorised access
- Duplicate request / retry
- Empty and boundary states
- Mobile layout where relevant

Use the project's current test stack. Add unit, integration and end-to-end tests where appropriate. At minimum, test critical database/RLS rules and end-to-end academic gates.

Never use production payment credentials for tests. Use provider sandbox/test mode.

## 12. Secrets and environment

- Keep `.env` files out of version control.
- Update `.env.example` with variable names only, never real values.
- Document where each secret belongs.
- Never print secrets in logs or summaries.
- Do not request or expose the Supabase service-role key in frontend environment variables.
- Confirm environment before running migrations or destructive commands.
- Prefer local/staging project for schema and integration tests.

## 13. Documentation

Keep the following up to date:
- `README.md`: product overview and setup
- `CLAUDE.md`: engineering rules
- `docs/IMPLEMENTATION_PLAN.md`: phase plan and acceptance gates
- `docs/ARCHITECTURE.md`: architecture and data flow
- `docs/DATABASE.md`: schema, relationships, RLS and storage policies
- `docs/DECISIONS.md`: important product/technical decisions and unresolved questions
- `docs/TESTING.md`: commands and test strategy

Do not invent provider credentials, brand assets, programme content, accreditation, legal claims or operational policies. Mark missing information as a decision or placeholder.

## 14. Completion report format

At the end of each phase, report:

1. **Completed:** concrete functionality delivered.
2. **Database:** migrations, policies, functions and storage changes.
3. **Security:** roles and access rules implemented/tested.
4. **Verification:** exact commands run and pass/fail results.
5. **Known limitations:** anything not completed or not tested.
6. **Next phase:** the next approved step.

The goal is reliable, maintainable software. Work methodically, preserve existing work, and prove each feature works before moving forward.


---

# PART 3 — STAGED IMPLEMENTATION PLAN (formerly docs/IMPLEMENTATION_PLAN.md)

# IDPPAG Academy — Claude Code Implementation Plan

This document turns the product requirements into a staged engineering roadmap. Claude Code must inspect the repository before executing any phase and must not assume that the project is empty.

## Delivery method

Build one complete vertical slice at a time. A phase is complete only when its UI, data model, backend rules, security, error states and tests work together.

### Phase 0 — Repository and environment audit

**Tasks**
- Inspect source tree, package manager, framework, routes, styling and component conventions.
- Inspect Supabase configuration, migrations, generated types, Edge Functions, buckets and RLS.
- Identify existing functionality and regressions baseline.
- Confirm local, staging and production environment separation.
- Record unknowns and product decisions.

**Deliverables**
- `docs/ARCHITECTURE.md`
- `docs/DECISIONS.md`
- `docs/TESTING.md`
- Updated implementation checklist

**Gate**
- Existing build/lint/typecheck/test status recorded.
- No destructive changes made.
- Proposed architecture matches the actual repository.

## Phase 1 — Design system and application shell

**Tasks**
- Confirm official logo, colours and typography; use a documented temporary palette only if assets are not available.
- Establish design tokens, typography scale, spacing, radii, shadows, borders and responsive breakpoints.
- Build reusable buttons, inputs, selects, textareas, cards, badges, tabs, dialogs, dropdowns, tables, pagination, alerts, skeletons and empty states.
- Build public, student and staff layout shells.
- Implement responsive navigation, breadcrumbs and page titles.
- Add accessibility and keyboard support.

**Gate**
- Components render consistently at mobile, tablet and desktop widths.
- All controls have functional states.
- No duplicated one-off styling where a shared component is appropriate.

## Phase 2 — Supabase foundation, identity and authorisation

**Tasks**
- Establish profiles linked to `auth.users`.
- Create staff profile and role/permission model.
- Implement secure role assignment process.
- Add helper functions only where necessary, with safe `search_path` and privilege design.
- Enable RLS on exposed tables.
- Add policies for anonymous, student and staff access.
- Add audit-log foundation.
- Generate TypeScript database types.

**Gate**
- Student cannot access another student's private records.
- Staff access is scoped by role and assignment.
- Privileged operations reject unauthorised callers.
- RLS tests pass.

## Phase 3 — Public website and programme catalogue

**Tasks**
- Build Home, About, Programmes, programme detail, How It Works, Admissions, Faculty, Resources, FAQs, Contact and policies.
- Fetch published programme/course content from Supabase.
- Add metadata, SEO basics, responsive layouts and accessible navigation.
- Add certificate verification route shell (verification logic comes later).
- Use only approved institutional copy and assets.

**Gate**
- Admin-published catalogue content appears publicly.
- Draft/archived content is not exposed.
- Forms validate and provide clear success/error feedback.

## Phase 4 — Registration, profiles, applications and enrolment foundation

**Tasks**
- Implement sign-up, email verification, sign-in, sign-out, password recovery and protected routes.
- Build student profile completion.
- Separate account registration from application/enrolment.
- Add programme/course/cohort selection.
- Add application and enrolment status workflow.
- Add registrar review/assignment where required.
- Create student ID/reference using a safe server-side mechanism.

**Gate**
- New account does not automatically become a paid/active enrolment.
- Students can view only their own profile and enrolments.
- Registrar can manage permitted admission records.

## Phase 5 — Dynamic admin academic content builder

**Priority phase: the Academy must be able to manage its own content.**

**Tasks**
- Build programme CRUD.
- Build course CRUD, linked to programme where appropriate.
- Build module CRUD, ordering and reordering.
- Build lesson CRUD and lesson content editor.
- Support title, slug, subtitle, description, learning outcomes, prerequisites, duration, level, category, thumbnail, instructor, status and SEO fields as appropriate.
- Support lesson types: video, rich text, PDF/document, slide, audio, image and external resource.
- Add draft, preview, publish, unpublish and archive workflows.
- Validate required fields before publication.
- Add course/module/lesson versioning or snapshots to preserve student academic history.
- Add search, filters, pagination and safe archive confirmation.

**Gate**
- Admin creates a new programme/course/module/lesson without code changes.
- Saved content persists after refresh and across sessions.
- Published content is visible to the correct public/student audience.
- Draft and archived content is not exposed to students.
- Existing student progress is not lost after content edits.

## Phase 6 — Secure media and resource management

**Tasks**
- Create private storage buckets for restricted course resources and submissions.
- Define file size and MIME allowlists.
- Implement upload progress, retry and failure handling.
- Store metadata and object paths in database.
- Use signed URLs for protected downloads.
- Support thumbnail and caption/transcript references.
- Decide whether large videos use Supabase Storage or a dedicated streaming provider.
- Add replacement/version rules for media.

**Gate**
- Unauthorised user cannot fetch private media.
- Enrolled student can access entitled media.
- File upload rejects disallowed type/size.
- Deleting/replacing a resource does not break historical submissions.

## Phase 7 — Cohorts and 30-day challenge engine

**Tasks**
- Build cohort management with programme/course association, timezone, start date and capacity/status if needed.
- Build reusable challenge templates and cohort-specific schedules.
- Build daily activities with content/resource links and deadlines.
- Assign challenge records to enrolled students.
- Implement completion states and overdue calculation.
- Implement extension request, approval/rejection and audit.
- Preserve original deadline and record revised deadline separately.
- Build student calendar/list view and admin monitoring.
- Implement reminder jobs with idempotency.

**Gate**
- Cohort-specific schedule dates calculate correctly across timezone boundaries.
- Original deadline remains unchanged after extension.
- Unapproved late work remains overdue.
- Duplicate reminder jobs do not send duplicate messages.

## Phase 8 — Student learning portal and progress

**Tasks**
- Build student dashboard with real data.
- Build programme/course overview and curriculum navigation.
- Build lesson player/viewer and resource list.
- Track lesson status and completion prerequisites.
- Add resume position and progress state.
- Add announcements and support entry points.
- Add loading, empty, error and retry states.

**Gate**
- Student sees only enrolled/published content.
- Progress is persisted in Supabase.
- Dashboard metrics are derived from actual records, not hard-coded values.

## Phase 9 — Video playback tracking

**Tasks**
- Implement player integration.
- Define server-validated playback event contract.
- Record session, lesson, timestamp, position and playback metadata needed for validation.
- Calculate valid watched intervals without double counting.
- Handle seek events, pause, ended, reconnect and duplicate event submissions.
- Configure completion threshold (default 90%).
- Add knowledge checkpoints where configured.
- Add staff override with mandatory reason and audit event.

**Gate**
- Seeking to the end does not mark a video complete.
- Duplicate playback events do not inflate watch time.
- Valid watch time reaches the configured threshold before completion.
- System does not claim to measure attention.

## Phase 10 — Assessments and three-scenario engine

**Tasks**
- Build assessment builder for authorised staff.
- Support exactly three active scenarios for each published scenario assessment.
- Add scenario title, prompt, context, attachments, instructions, deadline and submission format.
- Add question-based assessments where required.
- Build student scenario selection.
- Enforce one selected scenario per assessment attempt.
- Lock selection after work starts/submission unless authorised reset.
- Build submission form and secure file attachments.
- Add attempt, resubmission and status workflow.

**Gate**
- Student can select only one scenario.
- Backend/database prevents duplicate selections.
- Student cannot change locked selection without authorised audited reset.
- Unpublished assessments are not accessible.

## Phase 11 — Grading, rubrics, reassessment and portfolio

**Tasks**
- Build rubric editor and scoring.
- Support configurable pass mark.
- Assign assessors and scope their access.
- Build marking queue and submission review.
- Record criterion scores, total, feedback, assessor, timestamps and decision.
- Implement return for revision, fail and pass states.
- Implement reassessment attempts.
- Create portfolio item on qualifying pass, idempotently.
- Allow student to review and export permitted portfolio artefacts.
- Warn users not to publish confidential personal or organisational data.

**Gate**
- Unassigned assessor cannot access submission.
- Grade changes are permission checked and audited.
- Portfolio item is not duplicated on webhook/retry.
- Failed work does not appear as passed portfolio evidence.

## Phase 12 — Final project and human assessor workflow

**Tasks**
- Configure final project brief, eligibility, deadlines and rubric.
- Unlock project only when prerequisites are satisfied.
- Accept secure student submission and version history.
- Assign qualified assessor.
- Build assessor review, scoring, feedback and decision workflow.
- Support revision/resubmission.
- Record human approval and identity.
- Prevent self-approval where policy requires separation of duties.

**Gate**
- Final project cannot be marked passed by student or unauthorised staff.
- Approval is recorded with assessor identity and rubric.
- Certificate engine receives only a trusted, persisted final decision.

## Phase 13 — Badges, certificate engine and public verification

**Tasks**
- Define badge templates and award conditions.
- Implement badge issuance and history.
- Implement certificate eligibility checks server-side.
- Generate unique certificate serial and secure verification token.
- Generate branded PDF on the server.
- Add QR code pointing to public verification route.
- Build public verification page with minimal approved information.
- Support certificate revocation and replacement with preserved history.

**Gate**
- Certificate cannot issue before all requirements pass.
- Repeated trigger does not create duplicate certificates.
- Public verification does not expose private student data.
- Revoked certificate displays revoked status.

## Phase 14 — Flutterwave and finance operations

**Tasks**
- Use Flutterwave sandbox first.
- Build server-side payment initiation.
- Store unique payment reference and expected amount/currency.
- Implement webhook signature verification according to current provider documentation.
- Verify transaction server-side.
- Make webhook processing idempotent.
- Activate enrolment only after verified successful payment.
- Add receipt, failure, refund and reconciliation states.
- Add finance dashboard and scoped permissions.

**Gate**
- Client redirect alone cannot activate enrolment.
- Invalid signature or amount mismatch is rejected.
- Repeated webhook cannot duplicate enrolment.
- Secret keys never appear in browser bundle or logs.

## Phase 15 — Notifications, analytics and institutional dashboards

**Tasks**
- Build in-app notifications and email templates.
- Add event-driven notices for admission, deadlines, grading, extensions and certificates.
- Add role-specific dashboards.
- Add filters by programme, cohort and date range.
- Use accurate database-backed KPIs.
- Add exports with permission checks and audit.
- Avoid presenting estimates as confirmed financial or academic figures.

**Gate**
- Dashboards reflect real records.
- Role permissions constrain every report.
- Notification retries are safe and do not duplicate messages.

## Phase 16 — Security, accessibility, performance and release readiness

**Tasks**
- Review all RLS policies and storage policies.
- Test role matrix.
- Check secrets and environment variables.
- Add rate limits and abuse protection to public endpoints.
- Test upload validation and signed URL expiry.
- Run dependency/security checks available in the stack.
- Test keyboard navigation and contrast.
- Test mobile/tablet/desktop.
- Optimise images, queries, indexes and loading.
- Verify backups and restoration procedure.
- Add error monitoring and operational runbook.
- Prepare staff training and pilot plan.

**Gate**
- Critical end-to-end journey passes.
- No known critical/high security issue remains unresolved.
- Build, typecheck, lint and tests pass.
- Backup restore procedure is documented and tested.
- Production secrets are configured securely.

---

## Cross-phase data model checklist

The final schema should be derived from actual workflows and existing project state. Likely domains:

| Domain | Example entities |
|---|---|
| Identity | profiles, staff_profiles, roles, permissions, user_roles |
| Academic catalogue | programmes, courses, course_versions, modules, lessons, lesson_resources |
| Delivery | cohorts, cohort_courses, enrolments |
| Challenge | challenge_templates, challenge_days, challenge_activities, student_activities, extension_requests |
| Video | video_assets, playback_sessions, playback_events, lesson_progress |
| Assessment | assessments, scenarios, questions, assessment_attempts, scenario_selections |
| Submissions | submissions, submission_files, rubrics, rubric_criteria, grades, feedback |
| Portfolio | portfolio_items |
| Final project | final_projects, project_submissions, assessor_assignments, assessor_decisions |
| Credentials | badge_definitions, badge_awards, certificates, certificate_events |
| Finance | invoices, payments, refunds, payment_events |
| Communications | announcements, notifications, notification_deliveries |
| Governance | audit_logs, platform_settings |

This is a planning inventory, not permission to create every table blindly. Confirm the minimal normalised schema and constraints before each migration.

## Required business invariants to enforce

- An enrolment must link a student to the relevant programme/course/cohort.
- A student cannot access paid content without valid access entitlement.
- A published scenario assessment has exactly three active scenarios.
- A student has one selected scenario per assessment attempt.
- A passed assessment can create at most one portfolio item for the relevant pass.
- Original challenge deadlines are preserved.
- Extensions are separate, approved records.
- Only authorised assessors can record final project decisions.
- A certificate is issued only once per qualifying enrolment/award unless a controlled replacement process is used.
- Payment confirmation is verified and idempotent.
- Published course changes do not silently alter historical assessment evidence.

## Product decisions to confirm before dependent implementation

Claude Code must not invent these:

1. Official logo, brand palette and fonts.
2. Whether “programme” and “course” are distinct catalogue levels for the Academy.
3. Whether payment is per programme, course, cohort or invoice.
4. Whether students can enrol in multiple programmes simultaneously.
5. Cohort timezone and whether deadlines use calendar days or working days.
6. Whether all modules require scenarios or only designated assessed modules.
7. Whether 90% video threshold is universal or lesson-configurable.
8. Exact reassessment limits and appeal workflow.
9. Badge criteria and whether badges are mandatory for graduation.
10. Certificate award wording, signatories and public verification fields.
11. Video hosting provider and file-size limits.
12. Transactional email provider and notification channels.
13. Refund, access suspension and cancellation policy.
14. Retention periods and privacy/legal policy approval.

Use documented safe defaults for non-blocking UI work, but do not implement irreversible academic, financial or legal policy without approval.

## Release acceptance journey

Use a staging environment and test accounts for each role:

1. Super Admin creates programme, course, modules and lessons.
2. Admin uploads video and PDF to private storage.
3. Admin publishes content and creates cohort.
4. Admin configures 30-day activities and deadlines.
5. Admin creates an assessment with three scenarios and rubric.
6. Student registers and enrols.
7. Payment is sandbox-verified if payment is enabled.
8. Student accesses only entitled course content.
9. Student completes lessons and video requirements.
10. Student selects one scenario and submits.
11. Assigned assessor grades and passes the work.
12. Portfolio item is created once.
13. Student submits final project.
14. Assigned qualified assessor approves it.
15. Backend verifies every graduation requirement.
16. Certificate PDF is issued and public verification works.
17. Unauthorised role tests confirm access is denied.
18. Audit log records sensitive actions.

Do not mark the platform launch-ready until this journey and its failure/unauthorised variants have been tested.


# MASTER EXECUTION DIRECTIVE — SINGLE SOURCE OF TRUTH

This file combines the original product README, Claude Code engineering rules, and the 16-phase implementation plan. It is the only instruction document the operator needs to provide Claude Code. Treat every section as binding unless repository inspection proves a requirement conflicts with existing production data or an approved product decision. If there is a conflict, STOP the affected change, document it, and request a decision.

## A. Mandatory external research before design and implementation

Claude Code MUST use its available web research/browser/search capabilities before making significant architecture, UI, security, payment, video, or integration decisions. Do not assume that memory or old examples are current. Research official primary sources first, then reputable implementation references.

### Research checklist

1. **Supabase official documentation** — current Auth, PostgreSQL, RLS, Storage, signed URLs, Edge Functions, database migrations, local development, security guidance and generated TypeScript types.
2. **React and the repository's actual framework** — current official docs and recommended patterns for routing, data loading, forms, accessibility and performance. Do not migrate frameworks simply because a reference uses another stack.
3. **UI/UX inspiration** — inspect at least 3–5 current, high-quality LMS / learning platforms and 2–3 polished SaaS admin dashboards. Study their information architecture, navigation, course discovery, lesson player, progress visualisation, tables, filters, responsive behaviour and interaction patterns. Examples to investigate may include Moodle Workplace, Canvas LMS, LearnWorlds, Teachable, Thinkific, Coursera for Business, Linear, Stripe Dashboard and Vercel Dashboard. These are research references, not templates to copy. Verify current URLs and products.
4. **Component and accessibility references** — official documentation for the UI component library already installed or selected, WCAG 2.2 AA guidance, keyboard interaction patterns, focus visibility, contrast, form errors and reduced motion.
5. **Flutterwave official docs** — current payment initiation, transaction verification, webhook signature verification, test mode, refunds and idempotency guidance. Never implement payment based solely on a blog post.
6. **Video provider documentation** — compare Supabase Storage with at least one dedicated streaming provider if video size, adaptive bitrate, signed playback or analytics needs justify it. Research secure playback and signed token patterns.
7. **Email / notification provider** — research current official docs only after the project requirements and budget are understood.
8. **Certificate / PDF / QR libraries** — verify maintenance, licensing, server-side support, security posture and output quality before adoption.
9. **Applicable legal/regulatory references** — use official NDPC/NDPA and UK ICO/UK GDPR resources when implementing course claims, privacy workflows or programme content. Do not present legal advice or invent institutional accreditation.

### Source quality and research record

- Prefer official documentation and primary sources. Use reputable secondary sources only to clarify implementation trade-offs.
- Record the page title, organisation, URL, date accessed, key finding, and decision affected in `docs/RESEARCH_LOG.md`.
- Include source links in relevant architecture/decision notes.
- Check version/date and flag any documentation that appears stale.
- Do not copy proprietary layouts, brand assets, text, code or images. Create an original IDPPAG design system informed by patterns, not copied screens.
- Do not claim research was performed unless the source was actually opened/read.
- If Claude Code has no browser/search capability, clearly report the limitation and ask the operator to enable a web research tool or provide sources. Do not silently skip this mandatory requirement.
- Research should inform decisions, not become an excuse to endlessly browse. After documenting relevant findings, proceed with the phase.

### Research gates

Before Phase 1, produce a short design research report with links and a proposed original visual direction. Before Phase 2, produce a Supabase security/schema research note. Before payment implementation, verify Flutterwave docs. Before video implementation, verify the selected provider's current docs. Re-check official documentation if APIs or SDK versions have changed.

## B. Premium UI/UX quality bar — non-negotiable

The platform must feel like a premium, contemporary professional learning product. “Sleek LMS” means excellent hierarchy, clarity, consistency, speed and usability — not merely dark backgrounds, gradients or oversized cards. Design for students who need to understand where they are, what to do next, how they are progressing and what is due. Design for administrators who need to manage complex academic operations without confusion.

### B1. Visual system

- Establish a documented design system before building feature pages. Confirm official IDPPAG logo, colours and typography from supplied assets. If unavailable, propose a restrained temporary palette and clearly label it pending approval; do not invent official brand standards.
- Use a confident institutional foundation: deep navy/ink or charcoal, warm neutral/light surfaces, restrained brand accent and accessible semantic colours. Ensure colour contrast meets WCAG 2.2 AA.
- Use a modern, highly legible type scale with consistent heading, body, label, metadata and numeric styles. Use no more than two font families unless justified.
- Define design tokens for colour, spacing, typography, border, radius, shadow, elevation, breakpoints, motion and focus rings.
- Use consistent page widths, grid, alignment and vertical rhythm. Avoid random spacing.
- Cards should have purposeful hierarchy: clear title, concise supporting text, relevant metadata, meaningful action, subtle border/elevation and distinct hover/focus/selected/disabled states. Do not put every item in a card.
- Use restrained shadows, subtle surface differentiation and minimal decorative gradients. Avoid glassmorphism overload, noisy backgrounds, excessive animation, unnecessary icon decoration and crowded dashboards.
- Use real institutional content and carefully chosen imagery only when approved. Avoid fake testimonials, fake statistics, fake partners, fake accreditation and lorem ipsum in production views.

### B2. Information architecture and navigation

- Keep public website, student portal and staff/admin portal visually related but contextually distinct.
- Student desktop layout: compact, collapsible left navigation; clear top bar; page title and context; primary content area; optional right-side contextual panel only when useful.
- Student mobile layout: accessible compact header and bottom/tab or drawer navigation; lesson content must be comfortable on narrow screens. Avoid desktop sidebar squeezed onto mobile.
- Admin layout: efficient sidebar with grouped modules, clear active state, breadcrumbs, page-level primary action and contextual filters. Support dense data tables without making them unreadable.
- Use consistent navigation labels. A student should not need to guess whether an item is a course, programme, module, challenge or assessment.
- Use progressive disclosure for advanced settings. Keep the common task simple and expose advanced controls when needed.

### B3. Required UX states

Every data-driven page and control must include appropriate: initial loading, skeleton/loading, empty state with next action, error state with recovery, success confirmation, disabled state, validation state, permission-denied state, and stale/offline/retry behaviour where relevant. Do not show a blank screen or silently fail.

Forms need labels, helper text, clear required/optional indication, inline validation, server error mapping, save/cancel behaviour, unsaved-change warning where appropriate, and confirmation for destructive or irreversible actions.

Tables need search, filters, sort, pagination, row actions, bulk actions only where safe, responsive treatment, accessible headers and empty/loading states. Use real data.

### B4. Student learning experience

- Dashboard should answer: What programme am I in? What is my next task? What is due? How much have I completed? What feedback needs attention?
- Show course/module progress using accurate database-backed progress, not decorative estimates.
- Lesson view should prioritise lesson title, course/module context, video or content, learning objectives, resources, completion state, previous/next lesson and notes/checkpoints if configured.
- The 30-day challenge should have a clear calendar/timeline and list alternative, day status, due date, completion state and extension status.
- Assessments should clearly explain scenario selection, submission requirements, deadline, allowed file types, rubric criteria and current attempt state.
- Feedback should be readable and actionable, with criterion scores, assessor comments and resubmission status.
- Portfolio should make passed work easy to review and export while protecting confidential information.

### B5. Admin content management experience

- Build an admin-first course authoring workflow: create programme → course → modules → lessons → upload video/resources → configure outcomes and assessments → preview as student → publish.
- Provide a curriculum tree or structured outline with drag-and-drop/reorder only if keyboard-accessible and robust. Always provide accessible move-up/move-down controls as an alternative.
- Include draft autosave or explicit save state, validation checklist, preview mode, publish confirmation, version history and archive/restore behaviour.
- Media upload must show file name, type, size, upload progress, success/failure, retry, replacement and access status.
- Admin should be able to create future programmes and courses without developer intervention. No hard-coded course catalogue or fixed curriculum in frontend source.

### B6. Responsive and accessible behaviour

- Test common mobile, tablet, laptop and wide desktop sizes.
- Keyboard-only operation must work for navigation, dialogs, menus, tables, forms, tabs, media controls and drag/reorder alternatives.
- Use semantic HTML, accessible names, focus management, visible focus, reduced-motion support and descriptive errors.
- Do not use colour alone to convey status.
- Do not use tiny text or rely on hover-only actions.
- Verify WCAG 2.2 AA where practical and document any remaining exception.

## C. Mandatory stage-by-stage reporting and approval workflow

Claude Code must not run through all phases in one uncontrolled generation. Work one phase at a time. At the end of EACH phase, stop and give the operator a complete, plain-English stage report. Do not silently continue to the next phase. The operator must explicitly approve the next phase, unless the operator has clearly authorised a sequence in the current session.

### C1. Before starting a phase, report

1. Phase number and name.
2. What this phase is meant to deliver in plain language.
3. What existing files/components/tables it will inspect or may change.
4. Dependencies and risks.
5. Research required and official sources to check.
6. Exact acceptance tests that will prove it works.
7. Whether it is safe to proceed without changing production data.

### C2. After completing a phase, report in this exact structure

**STAGE REPORT — Phase [N]: [Name]**

- **Outcome:** What now works, explained in simple language.
- **User-visible changes:** Pages, screens, components and workflows delivered.
- **Admin capability:** What authorised staff can now create/manage.
- **Database changes:** Migration filenames, tables, columns, constraints, indexes, triggers and functions added/changed. State “none” if none.
- **Security:** RLS policies, storage policies, role checks, server-side validation and negative tests performed.
- **Files changed:** List key paths and why.
- **Research completed:** Sources opened, URLs, findings and decisions.
- **Tests run:** Exact commands, not generic “tested”.
- **Results:** Pass/fail counts and failures. If a command was not run, say “not run” and why.
- **Manual verification:** Exact steps and observed results.
- **Known issues / limitations:** Include unresolved bugs, assumptions, placeholders and untested integrations.
- **Environment status:** Whether local, staging or production was used; never imply production was tested if it was not.
- **Next stage:** What the next phase will do and what it depends on.
- **Approval request:** Ask the operator whether to proceed to the next phase.

Update `docs/BUILD_STATUS.md` after every stage with phase status: NOT STARTED / IN PROGRESS / BLOCKED / COMPLETE / VERIFIED. “Complete” and “verified” are different: use VERIFIED only when the acceptance gate passes.

If a phase fails, report the failure and fix it within the phase. Do not hide failed tests, downgrade tests, delete assertions, or mark a phase verified with a known blocking defect. If a failure is unrelated and pre-existing, document it separately and explain why it does not block this phase.

## D. Beginner-friendly implementation communication

Explain the work so a non-specialist project owner can follow it. Avoid unexplained technical jargon. When a technical term is necessary, define it briefly the first time. Distinguish clearly between: implemented, locally tested, deployed to staging, connected to a live provider, and verified in production.

Do not overwhelm the operator with giant code dumps. Make changes in the repository, then report what changed and how to verify it. Ask only for credentials or product decisions that are genuinely required. Never ask the operator to paste secrets into chat or commit them.

## E. Database and SQL correctness rules

- Inspect the live/current schema and migration history before writing SQL. Do not assume table names or recreate existing structures.
- Use forward-only migrations. Never edit an already-applied migration to change production history.
- Each migration must be deterministic, reviewable and safe to run in the intended environment. Use transactions where supported.
- Add foreign keys, NOT NULL, CHECK, UNIQUE constraints and indexes to enforce important invariants in the database, not only in React.
- Consider concurrency and race conditions for enrolment, scenario selection, grading, payments, extensions and certificate issuance. Use transactions/unique constraints/idempotency keys where appropriate.
- Enable RLS on all exposed tables. Write explicit policies for SELECT/INSERT/UPDATE/DELETE as needed. Test both allowed and denied access using multiple role accounts.
- Avoid overly broad policies such as `auth.uid() is not null` for sensitive tables. Do not rely on client-side role checks.
- Protect SECURITY DEFINER functions: fixed safe `search_path`, minimum privileges, strict caller checks and no accidental public execution.
- Keep service-role credentials on trusted server-side functions only. Never expose secrets in VITE_/NEXT_PUBLIC_ variables, browser bundles, logs or reports.
- Generate/update Supabase TypeScript types after schema changes using the project's current supported workflow.
- Include rollback/mitigation notes for risky migrations. Never run destructive production SQL without explicit operator approval and a verified backup.
- Do not fabricate schema output. If remote Supabase access is unavailable, state that migrations are authored but not applied.

## F. Definition of real functionality

A screen is not complete merely because it looks attractive. Every visible button, link, menu, filter, upload, form, tab and action must do what its label promises. If an integration is not configured, show a clear setup state and do not pretend it succeeded. No fake metrics, fake payment confirmation, fake certificate, hard-coded student progress or dead buttons.

## G. Additional implementation safeguards

- Preserve working functionality and existing design patterns where appropriate.
- Use actual repository package scripts and package manager. Do not assume npm if pnpm/yarn/bun is in use.
- Do not add a dependency for a trivial feature. Check licence and maintenance status before adding a package.
- Keep components modular, typed and testable. Separate UI, domain logic, data access and validation.
- Use database-backed content once the admin content builder exists.
- Keep audit events for grade edits, role changes, payment status changes, content publishing, deadline extensions and certificate actions.
- Never use real student or payment data in demo fixtures.
- Use sandbox/test provider accounts for integrations.
- Do not claim that a webhook, email, video, PDF, QR, analytics or notification integration works until an end-to-end test succeeds.
- If a requirement is legally, academically or financially consequential, do not invent policy. Record it in `docs/DECISIONS.md` and request approval.

## H. Required documentation generated and maintained in the repository

Maintain these files as work progresses:

- `docs/BUILD_STATUS.md` — stage-by-stage status and test evidence.
- `docs/ARCHITECTURE.md` — actual architecture and data flows.
- `docs/DECISIONS.md` — decisions, open questions and approvals.
- `docs/RESEARCH_LOG.md` — external research sources and findings.
- `docs/TESTING.md` — commands, fixtures and test strategy.
- `docs/DATABASE.md` — schema relationships, migrations, RLS and storage policies.
- `docs/SECURITY_REVIEW.md` — threat review, access matrix and outstanding risks.
- `docs/DEPLOYMENT.md` — environment setup and release procedure.

Do not generate empty documents merely to tick a box. Each must contain useful current information.

## I. The first Claude Code instruction

When the operator provides this file, begin with **Phase 0 only**. Read this entire file. Inspect the repository and Supabase configuration. Do not write feature code, change schema, install packages, run destructive commands or deploy anything during the initial audit. Run only safe baseline checks. Research current official repository/framework/Supabase docs where needed. Produce the Phase 0 report and ask for approval before Phase 1.

The first response must explain in simple language what you found, what is already working, what is missing, what could break, what research was performed and what you recommend. Never assume the project is empty.

---

# END OF MASTER EXECUTION DIRECTIVE


---

# COPY-AND-PASTE STARTER PROMPT FOR CLAUDE CODE

```text
You are the lead engineer for IDPPAG Academy / IDPPAG LEARN. Read the entire IDPPAG_MASTER_BUILD_SPEC.md before taking action. It is the single source of truth for product requirements, engineering rules, implementation phases, UI/UX quality, external research and reporting.

Start with Phase 0 ONLY. Inspect the existing repository and its Supabase configuration. Do not write feature code, alter database schema, install packages, change framework versions, deploy, or run destructive commands during this first audit. Preserve all existing work and data.

You MUST research current official documentation and inspect current high-quality LMS and SaaS dashboard references before making design or technical decisions. Record actual sources and URLs in docs/RESEARCH_LOG.md. Do not claim to have researched a source unless you opened it. If web access is unavailable, stop and report that limitation rather than pretending.

The visual target is a premium, sleek, modern, highly usable LMS: exceptional information hierarchy, clean typography, refined cards, clear student progress and next actions, an efficient admin course builder, responsive layouts, accessibility, and complete loading/empty/error/success states. Research patterns from multiple current products, but create an original IDPPAG identity; do not copy designs.

The administrator must be able to create future programmes and courses from the admin interface, including modules, lessons, titles, descriptions, video uploads, files, resources, assessments, scenarios, schedules, rubrics and publishing controls, without developer code changes.

Implement one phase at a time. At the end of every phase, update docs/BUILD_STATUS.md, run the exact relevant tests, produce the required detailed STAGE REPORT, and STOP for my approval before starting the next phase. Never hide failures or claim a feature is working unless it has been tested.

First deliver the Phase 0 audit report in plain, beginner-friendly language: actual stack, repository map, existing features, Supabase schema/migrations/RLS/storage, baseline test results, external research performed, risks, missing information, and proposed next steps.
```
