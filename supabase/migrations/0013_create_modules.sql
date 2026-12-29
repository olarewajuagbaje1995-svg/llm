-- Phase 5: Dynamic admin academic content builder
-- Migration 0013: modules
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Modules group lessons within a course and control ordering.
create table if not exists public.modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.modules is 'Modules within a course (draft/offline).';
comment on column public.modules.position is 'Display order of the module within the course.';

-- Indexes
create index if not exists modules_course_id_idx on public.modules (course_id);
create index if not exists modules_course_position_idx on public.modules (course_id, position);

-- Deny-by-default: enable RLS.
alter table public.modules enable row level security;

-- Explicit per-operation policies.
-- Modules are readable by everyone when their course (and programme) are published.
create policy modules_select_public
  on public.modules for select
  to authenticated
  using (
    exists (
      select 1 from public.courses c
      join public.programmes p on p.id = c.programme_id
      where c.id = modules.course_id
        and c.status = 'published'
        and p.status = 'published'
    )
  );

-- Staff can read all modules.
create policy modules_select_staff
  on public.modules for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff insert modules.
create policy modules_insert_staff
  on public.modules for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff update modules.
create policy modules_update_staff
  on public.modules for update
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

-- Staff delete modules.
create policy modules_delete_staff
  on public.modules for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

-- Helper: module_is_published(module_id) — non-recursive, fixed search_path.
create or replace function public.module_is_published(module_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.modules m
    join public.courses c on c.id = m.course_id
    join public.programmes p on p.id = c.programme_id
    where m.id = module_id
      and c.status = 'published'
      and p.status = 'published'
  );
end;
$function$;
