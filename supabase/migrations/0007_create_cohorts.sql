-- Phase 4: Registration, profiles, applications and enrolment foundation
-- Migration 0007: cohorts
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Cohorts represent a scheduled intake for a programme.
create table if not exists public.cohorts (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  name text not null,
  slug text not null unique,
  start_date date not null,
  end_date date,
  capacity integer,
  status text not null default 'open' check (status in ('open', 'closed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.cohorts is 'Scheduled programme intakes (draft/offline).';
comment on column public.cohorts.slug is 'Machine-readable cohort identifier, e.g. cohort-4-jan-2025.';
comment on column public.cohorts.status is 'open = accepting applications, closed = full or paused, archived = historical.';

-- Indexes
create index if not exists cohorts_programme_id_idx on public.cohorts (programme_id);
create index if not exists cohorts_slug_idx on public.cohorts (slug);
create index if not exists cohorts_status_idx on public.cohorts (status);

-- Deny-by-default: enable RLS.
alter table public.cohorts enable row level security;

-- Explicit per-operation policies.
-- Cohorts are readable by everyone (public catalogue).
create policy cohorts_select_public
  on public.cohorts for select
  to authenticated
  using ( true );

-- Only staff can insert/update/delete cohorts.
create policy cohorts_insert_staff
  on public.cohorts for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

create policy cohorts_update_staff
  on public.cohorts for update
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

create policy cohorts_delete_staff
  on public.cohorts for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

-- Helper: cohorts.is_open(cohort_id) — non-recursive, fixed search_path.
create or replace function public.cohort_is_open(cohort_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.cohorts
    where id = cohort_id
      and status = 'open'
  );
end;
$function$;
