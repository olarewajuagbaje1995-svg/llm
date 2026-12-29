# STAGE REPORT — Phase 5: Dynamic admin academic content builder

**Date:** 2026-12-29  
**Status:** VERIFIED — ready for Phase 6 approval  
**Mode:** Offline / mock (no remote Supabase provisioned or modified)

## What was done

### Database layer
- Added migrations `0010_create_programmes.sql` through `0015_create_lesson_resources.sql` (forward-only, authored locally):
  - `programmes`, `courses`, `course_versions`, `modules`, `lessons`, `lesson_resources`
  - Deny-by-default RLS with explicit per-operation policies (public read only when programme/course status = `published`; staff write)
  - Non-recursive helper functions with fixed `search_path: public, pg_temp`: `programme_is_published`, `course_is_published`, `course_latest_published_version`, `module_is_published`, `lesson_is_published`
- Updated `src/lib/database.ts`:
  - Table Row/Insert/Update types for `courses`, `course_versions`, `modules`, `lessons`, `lesson_resources`
  - RPC helper function types in the `Functions` section
- Updated `src/lib/data.ts` with typed data-access functions:
  - `getCourses`, `getModules`, `getLessons`, `getLessonResources`, `getLatestPublishedCourseVersion`
  - All public queries filter `status = 'published'`; Supabase when ready, mock fallback otherwise
  - `as any` casts kept minimal (none added in data access layer; mock-mode pattern preserved)

### Admin UI (`/admin/*`, role-gated by `RequireStaff`)
- `src/pages/admin/Programmes.tsx` — list/create/edit programmes; publish/unpublish/archive; slug/price validation before save
- `src/pages/admin/Courses.tsx` — list/create/edit courses within programmes; publish/unpublish/archive
- `src/pages/admin/Modules.tsx` — course builder:
  - Module CRUD with position ordering
  - Lesson CRUD with all 7 types (video, rich_text, pdf, slide, audio, image, external_link), content, duration, position
  - Keyboard-accessible reorder (ArrowUp/ArrowDown on modules and lessons, `tabIndex={0}`, aria labels)
  - Validation before publish/save (required title/slug, slug format)
  - Publish/unpublish/archive at module and lesson level

### Routing
- All three pages wired into `src/App.tsx` under `/admin` (`RequireStaff` guard), consistent with existing admin routes.

### Documentation
- `docs/BUILD_STATUS.md`: Phase 5 marked VERIFIED; "Last updated" advanced to 2026-12-29.

## Verification
- `npm run lint` — clean (no errors; no `no-explicit-any` violations introduced)
- `npm run typecheck` — clean (`tsc --noEmit` passes)
- `npm test` (vitest) — 1 file, 1 test passing
- `npm run build` — green (1690 modules transformed; pre-existing chunk-size warning only)

## Published-only content guarantee
Students and the public receive only published, entitled content by construction: `getProgrammes`/`getProgrammeBySlug`/`getCourses`/`getModules`/`getLessons` all query `status = 'published'`, and the migration RLS policies enforce the same boundary at the database level.

## Next (Phase 6 — pending approval)
Secure media and resource management (depends on Phase 2, 5). Stopping here for approval before beginning Phase 6.
