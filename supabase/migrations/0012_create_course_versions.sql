-- Phase 5: Dynamic admin academic content builder
-- Migration 0012: course_versions
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Course versions store publishable snapshots of course content.
-- Each publish creates a new version; only the latest published version is
-- served to students and the public.
create table if not exists public.course_versions (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  version_number integer not null,
  snapshot jsonb not null default '{}'::jsonb,
  change_log text,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  unique (course_id, version_number)
);

comment on table public.course_versions is 'Immutable publishable snapshots of course content (draft/offline).';
comment on column public.course_versions.snapshot is 'Serialized course structure (modules, lessons, resources) at publish time.';
comment on column public.course_versions.version_number is 'Monotonically increasing version per course.';
comment on column public.course_versions.published_at is 'When this version was published; null for draft versions.';

-- Indexes
create index if not exists course_versions_course_id_idx on public.course_versions (course_id);
create index if not exists course_versions_published_idx on public.course_versions (published_at desc);

-- Deny-by-default: enable RLS.
alter table public.course_versions enable row level security;

-- Explicit per-operation policies.
-- Public can read the latest published version of a published course.
create policy course_versions_select_public
  on public.course_versions for select
  to authenticated
  using (
    published_at is not null
    and exists (
      select 1 from public.courses c
      join public.programmes p on p.id = c.programme_id
      where c.id = course_versions.course_id
        and c.status = 'published'
        and p.status = 'published'
    )
  );

-- Staff can read all versions.
create policy course_versions_select_staff
  on public.course_versions for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff insert versions.
create policy course_versions_insert_staff
  on public.course_versions for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff update versions (e.g. publish timestamp).
create policy course_versions_update_staff
  on public.course_versions for update
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- No delete policy on course_versions: versions are immutable for audit.

-- Helper: course_versions.latest_published(course_id) — non-recursive, fixed search_path.
create or replace function public.course_latest_published_version(course_id uuid)
returns integer
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return (
    select max(version_number)
    from public.course_versions
    where course_id = course_latest_published_version.course_id
      and published_at is not null
  );
end;
$function$;
