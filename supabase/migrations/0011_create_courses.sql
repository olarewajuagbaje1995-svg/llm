-- Phase 5: Dynamic admin academic content builder
-- Migration 0011: courses
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Courses belong to a programme and group related modules/lessons.
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  title text not null,
  slug text not null unique,
  description text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.courses is 'Courses within an academic programme (draft/offline).';
comment on column public.courses.slug is 'Machine-readable course identifier.';
comment on column public.courses.status is 'draft = editing, published = visible, archived = retired.';

-- Indexes
create index if not exists courses_programme_id_idx on public.courses (programme_id);
create index if not exists courses_slug_idx on public.courses (slug);
create index if not exists courses_status_idx on public.courses (status);

-- Deny-by-default: enable RLS.
alter table public.courses enable row level security;

-- Explicit per-operation policies.
-- Courses are readable by everyone when published (and their programme is published).
create policy courses_select_public
  on public.courses for select
  to authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.programmes p
      where p.id = courses.programme_id
        and p.status = 'published'
    )
  );

-- Staff can read all courses.
create policy courses_select_staff
  on public.courses for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff insert courses.
create policy courses_insert_staff
  on public.courses for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff update courses.
create policy courses_update_staff
  on public.courses for update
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

-- Staff delete courses.
create policy courses_delete_staff
  on public.courses for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

-- Helper: course_is_published(course_id) — non-recursive, fixed search_path.
create or replace function public.course_is_published(course_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.courses c
    join public.programmes p on p.id = c.programme_id
    where c.id = course_id
      and c.status = 'published'
      and p.status = 'published'
  );
end;
$function$;
