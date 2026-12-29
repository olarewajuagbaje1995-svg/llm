-- Phase 4: Registration, profiles, applications and enrolment foundation
-- Migration 0009: enrolments
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Enrolments represent an active, paid enrolment of a student in a cohort.
-- Separate from applications: an enrolment is created only after an accepted
-- application and payment confirmation (payment handled in Phase 14).
create table if not exists public.enrolments (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete cascade,
  cohort_id uuid not null references public.cohorts(id) on delete cascade,
  application_id uuid references public.applications(id) on delete set null,
  student_id text not null unique,
  enrolment_reference text not null unique,
  status text not null default 'active' check (status in ('active', 'suspended', 'completed', 'withdrawn', 'refunded')),
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.enrolments is 'Active enrolments of students in cohorts (draft/offline).';
comment on column public.enrolments.student_id is 'Server-generated student identifier, e.g. IDP-2025-000123.';
comment on column public.enrolments.enrolment_reference is 'Server-generated enrolment reference, e.g. ENR-2025-000123.';
comment on column public.enrolments.status is 'active = current enrolment, suspended/paused, completed, withdrawn, refunded.';

-- Indexes
create index if not exists enrolments_profile_id_idx on public.enrolments (profile_id);
create index if not exists enrolments_programme_id_idx on public.enrolments (programme_id);
create index if not exists enrolments_cohort_id_idx on public.enrolments (cohort_id);
create index if not exists enrolments_application_id_idx on public.enrolments (application_id);
create index if not exists enrolments_student_id_idx on public.enrolments (student_id);
create index if not exists enrolments_status_idx on public.enrolments (status);

-- Deny-by-default: enable RLS.
alter table public.enrolments enable row level security;

-- Explicit per-operation policies.
-- Students can read their own enrolments.
create policy enrolments_select_owner
  on public.enrolments for select
  to authenticated
  using ( profile_id = auth.uid() );

-- Staff can read all enrolments for administration.
create policy enrolments_select_staff
  on public.enrolments for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

-- Staff insert enrolments after application acceptance + payment confirmation.
create policy enrolments_insert_staff
  on public.enrolments for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director')
    )
  );

-- Staff update enrolments (suspend/complete/withdraw).
create policy enrolments_update_staff
  on public.enrolments for update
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

-- No delete policy on enrolments: records are retained for audit.

-- Helper: enrolments.is_active_for_student() — non-recursive, fixed search_path.
create or replace function public.enrolment_is_active_for_student()
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.enrolments
    where profile_id = auth.uid()
      and status = 'active'
  );
end;
$function$;
