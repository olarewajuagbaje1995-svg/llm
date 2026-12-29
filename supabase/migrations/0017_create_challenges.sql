-- Phase 7: Cohorts and 30-day challenge engine
-- Migration 0017: cohort schedule/capacity, challenges, daily tasks, learner progress
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Cohort schedule/capacity extensions (0007 created the base cohorts table).
alter table if exists public.cohorts
  add column if not exists schedule_json jsonb not null default '{}'::jsonb,
  add column if not exists capacity_checked boolean not null default false;

comment on column public.cohorts.schedule_json is 'Cohort schedule (start/end dates, session cadence) as JSON (draft/offline).';
comment on column public.cohorts.capacity_checked is 'Whether enrolment capacity has been validated against the cohort cap.';

-- 30-day challenge definition tied to a programme/cohort.
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  cohort_id uuid references public.cohorts(id) on delete set null,
  title text not null,
  description text,
  duration_days integer not null default 30,
  status text not null check (status in ('draft','active','completed','archived')) default 'draft',
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.challenges is '30-day challenge definitions tied to a programme/cohort (draft/offline).';

-- Daily prompts/tasks within a challenge (day 1-30).
create table if not exists public.challenge_tasks (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  day_number integer not null check (day_number between 1 and 30),
  title text not null,
  prompt text not null,
  task_type text not null check (task_type in ('read','watch','reflect','submit','quiz')),
  due_offset_hours integer not null default 24,
  created_at timestamptz not null default now(),
  unique (challenge_id, day_number)
);

comment on table public.challenge_tasks is 'Daily challenge tasks, day 1 through 30 (draft/offline).';

-- Learner challenge progress/check-ins, scoped to active enrolments.
create table if not exists public.learner_challenge_progress (
  id uuid primary key default gen_random_uuid(),
  enrolment_id uuid not null references public.enrolments(id) on delete cascade,
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  task_id uuid references public.challenge_tasks(id) on delete set null,
  status text not null check (status in ('not_started','in_progress','completed','skipped')) default 'not_started',
  checked_in_at timestamptz,
  evidence_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (enrolment_id, task_id)
);

comment on table public.learner_challenge_progress is 'Learner challenge task progress and check-ins, scoped to enrolments (draft/offline).';

-- Indexes
create index if not exists challenges_programme_idx on public.challenges (programme_id);
create index if not exists challenges_cohort_idx on public.challenges (cohort_id);
create index if not exists challenge_tasks_challenge_day_idx on public.challenge_tasks (challenge_id, day_number);
create index if not exists learner_challenge_progress_enrolment_idx on public.learner_challenge_progress (enrolment_id);
create index if not exists learner_challenge_progress_challenge_idx on public.learner_challenge_progress (challenge_id);

-- Deny-by-default: enable RLS on all new tables.
alter table public.challenges enable row level security;
alter table public.challenge_tasks enable row level security;
alter table public.learner_challenge_progress enable row level security;

-- Challenges: public can view active challenges for published programmes;
-- staff manage all challenges.
create policy challenges_select_public
  on public.challenges for select
  to authenticated
  using (
    status = 'active'
    and exists (
      select 1 from public.programmes p
      where p.id = challenges.programme_id and p.status = 'published'
    )
  );

create policy challenges_manage_staff
  on public.challenges for all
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

-- Challenge tasks: public can view tasks of active challenges; staff manage all.
create policy challenge_tasks_select_public
  on public.challenge_tasks for select
  to authenticated
  using (
    exists (
      select 1 from public.challenges c
      where c.id = challenge_tasks.challenge_id
        and c.status = 'active'
        and exists (
          select 1 from public.programmes p
          where p.id = c.programme_id and p.status = 'published'
        )
    )
  );

create policy challenge_tasks_manage_staff
  on public.challenge_tasks for all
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

-- Learner progress: learners manage their own progress for their enrolments;
-- staff manage all progress.
create policy learner_challenge_progress_select_own
  on public.learner_challenge_progress for select
  to authenticated
  using (
    exists (
      select 1 from public.enrolments e
      where e.id = learner_challenge_progress.enrolment_id
        and e.profile_id = auth.uid()
    )
  );

create policy learner_challenge_progress_insert_own
  on public.learner_challenge_progress for insert
  to authenticated
  with check (
    exists (
      select 1 from public.enrolments e
      where e.id = learner_challenge_progress.enrolment_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy learner_challenge_progress_update_own
  on public.learner_challenge_progress for update
  to authenticated
  using (
    exists (
      select 1 from public.enrolments e
      where e.id = learner_challenge_progress.enrolment_id
        and e.profile_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.enrolments e
      where e.id = learner_challenge_progress.enrolment_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy learner_challenge_progress_manage_staff
  on public.learner_challenge_progress for all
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

-- Helper: challenge_is_active(challenge_id) — non-recursive, fixed search_path.
create or replace function public.challenge_is_active(challenge_id uuid)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.challenges c
    where c.id = challenge_is_active.challenge_id
      and c.status = 'active'
  );
end;
$function$;

-- Helper: learner_can_check_in(enrolment_id, task_id) — non-recursive, fixed search_path.
-- True when the enrolment is active and the task belongs to an active challenge.
create or replace function public.learner_can_check_in(enrolment_id uuid, task_id uuid)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.enrolments e
    where e.id = learner_can_check_in.enrolment_id
      and e.status = 'active'
  )
  and exists (
    select 1 from public.challenge_tasks t
    join public.challenges c on c.id = t.challenge_id
    where t.id = learner_can_check_in.task_id
      and c.status = 'active'
  );
end;
$function$;

-- Helper: enrolment_has_active_challenge(enrolment_id) — non-recursive, fixed search_path.
create or replace function public.enrolment_has_active_challenge(enrolment_id uuid)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.enrolments e
    join public.challenges c on c.programme_id = e.programme_id
    where e.id = enrolment_has_active_challenge.enrolment_id
      and e.status = 'active'
      and c.status = 'active'
  );
end;
$function$;
