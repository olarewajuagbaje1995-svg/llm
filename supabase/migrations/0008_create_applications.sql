-- Phase 4: Registration, profiles, applications and enrolment foundation
-- Migration 0008: applications
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Applications represent a learner's request to join a programme/cohort,
-- separate from an active paid enrolment. Applications are reviewed by
-- registrar/staff before conversion to an enrolment.
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete cascade,
  cohort_id uuid references public.cohorts(id) on delete set null,
  reference text not null unique,
  status text not null default 'submitted' check (status in ('submitted', 'under_review', 'accepted', 'rejected', 'withdrawn')),
  personal_statement text,
  cv_url text,
  submitted_at timestamptz not null default now(),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  review_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.applications is 'Learner applications to programmes, reviewed before enrolment (draft/offline).';
comment on column public.applications.reference is 'Server-generated application reference, e.g. APP-2025-000123.';
comment on column public.applications.status is 'submitted = pending review, under_review = staff evaluating, accepted/rejected/withdrawn = terminal.';

-- Indexes
create index if not exists applications_profile_id_idx on public.applications (profile_id);
create index if not exists applications_programme_id_idx on public.applications (programme_id);
create index if not exists applications_cohort_id_idx on public.applications (cohort_id);
create index if not exists applications_status_idx on public.applications (status);
create index if not exists applications_reference_idx on public.applications (reference);

-- Deny-by-default: enable RLS.
alter table public.applications enable row level security;

-- Explicit per-operation policies.
-- Applicants can read their own applications.
create policy applications_select_owner
  on public.applications for select
  to authenticated
  using ( profile_id = auth.uid() );

-- Staff can read all applications for review/administration.
create policy applications_select_staff
  on public.applications for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

-- Applicants can insert their own application.
create policy applications_insert_owner
  on public.applications for insert
  to authenticated
  with check ( profile_id = auth.uid() );

-- Staff can update/review applications.
create policy applications_update_staff
  on public.applications for update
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

-- No delete policy on applications: records are retained for audit.

-- Helper: applications.can_review(profile_id) — non-recursive, fixed search_path.
create or replace function public.application_can_review()
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.profile_id = auth.uid()
      and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
  );
end;
$function$;
