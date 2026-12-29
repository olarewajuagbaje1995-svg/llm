-- Phase 11: Grading, rubrics, reassessment and portfolio
-- Migration 0021: rubrics, grades, reassessment requests, portfolio items
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Rubrics define the scoring criteria used when grading an assessment attempt.
create table if not exists public.rubrics (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  criteria jsonb not null default '[]'::jsonb,
  max_score int not null default 100 check (max_score >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.rubrics is 'Scoring rubrics used to grade assessment attempts (draft/offline).';

-- Individual criteria within a rubric, each with its own max points.
create table if not exists public.rubric_criteria (
  id uuid primary key default gen_random_uuid(),
  rubric_id uuid not null references public.rubrics(id) on delete cascade,
  title text not null,
  description text,
  max_points int not null default 0 check (max_points >= 0),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.rubric_criteria is 'Scoring criteria within a rubric (draft/offline).';

-- Assessor-assigned grade for an assessment attempt, based on a rubric.
create table if not exists public.assessment_grades (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  rubric_id uuid not null references public.rubrics(id) on delete cascade,
  assessor_id uuid not null references public.profiles(id) on delete cascade,
  score int not null check (score >= 0),
  feedback text,
  status text not null default 'draft' check (status in ('draft','published')),
  graded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.assessment_grades is 'Grades assigned to assessment attempts (draft/offline).';

-- Learner-initiated request to retake/reassess a graded attempt.
create table if not exists public.reassessment_requests (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  decided_by uuid references public.profiles(id) on delete set null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.reassessment_requests is 'Learner reassessment/regrade requests (draft/offline).';

-- Learner portfolio items evidencing completed work.
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  artifact_url text,
  assessment_id uuid references public.assessments(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.portfolio_items is 'Learner portfolio items evidencing completed work (draft/offline).';

-- Deny-by-default: enable RLS on all new tables.
alter table public.rubrics enable row level security;
alter table public.rubric_criteria enable row level security;
alter table public.assessment_grades enable row level security;
alter table public.reassessment_requests enable row level security;
alter table public.portfolio_items enable row level security;

-- Rubrics: everyone may read active rubrics; staff manage all.
create policy rubrics_select_active
  on public.rubrics for select
  to authenticated
  using (is_active);

create policy rubrics_manage_staff
  on public.rubrics for all
  to authenticated
  using (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  )
  with check (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  );

-- Rubric criteria: everyone may read criteria for active rubrics; staff manage all.
create policy rubric_criteria_select_active
  on public.rubric_criteria for select
  to authenticated
  using (
    exists (
      select 1 from public.rubrics r
      where r.id = rubric_criteria.rubric_id
        and r.is_active
    )
  );

create policy rubric_criteria_manage_staff
  on public.rubric_criteria for all
  to authenticated
  using (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  )
  with check (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  );

-- Grades: learners read their own grades (via their attempt); staff manage all.
create policy assessment_grades_select_own
  on public.assessment_grades for select
  to authenticated
  using (
    exists (
      select 1 from public.assessment_attempts att
      where att.id = assessment_grades.attempt_id
        and att.profile_id = auth.uid()
    )
  );

create policy assessment_grades_manage_staff
  on public.assessment_grades for all
  to authenticated
  using (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  )
  with check (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  );

-- Reassessment requests: learners select/insert their own; staff manage all.
create policy reassessment_requests_select_own
  on public.reassessment_requests for select
  to authenticated
  using (profile_id = auth.uid());

create policy reassessment_requests_insert_own
  on public.reassessment_requests for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy reassessment_requests_manage_staff
  on public.reassessment_requests for all
  to authenticated
  using (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  )
  with check (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  );

-- Portfolio items: learners select/insert their own; staff manage all.
create policy portfolio_items_select_own
  on public.portfolio_items for select
  to authenticated
  using (profile_id = auth.uid());

create policy portfolio_items_insert_own
  on public.portfolio_items for insert
  to authenticated
  with check (profile_id = auth.uid());

create policy portfolio_items_manage_staff
  on public.portfolio_items for all
  to authenticated
  using (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  )
  with check (
    public.current_user_has_any_role(
      array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
    )
  );

-- Helper: publish_grade(attempt_id, rubric_id, score, feedback) — publishes a
-- grade for an attempt. Fixed search_path; non-recursive.
create or replace function public.publish_grade(
  p_attempt_id uuid,
  p_rubric_id uuid,
  p_score int,
  p_feedback text
)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $function$
declare
  v_grade_id uuid;
begin
  insert into public.assessment_grades (
    attempt_id, rubric_id, assessor_id, score, feedback, status, graded_at
  )
  values (
    p_attempt_id, p_rubric_id, auth.uid(), p_score, p_feedback,
    'published', now()
  )
  returning id into v_grade_id;

  return jsonb_build_object(
    'grade_id', v_grade_id,
    'attempt_id', p_attempt_id,
    'rubric_id', p_rubric_id,
    'score', p_score,
    'status', 'published'
  );
end;
$function$;

-- Helper: request_reassessment(attempt_id, reason) — creates a pending
-- reassessment request for the authenticated learner's attempt.
-- Fixed search_path; non-recursive.
create or replace function public.request_reassessment(
  p_attempt_id uuid,
  p_reason text
)
returns jsonb
language plpgsql
stable
set search_path = public, pg_temp
as $function$
declare
  v_profile_id uuid;
  v_request_id uuid;
begin
  select att.profile_id into v_profile_id
  from public.assessment_attempts att
  where att.id = p_attempt_id;

  insert into public.reassessment_requests (
    attempt_id, profile_id, reason, status, created_at, updated_at
  )
  values (
    p_attempt_id, v_profile_id, p_reason, 'pending', now(), now()
  )
  returning id into v_request_id;

  return jsonb_build_object(
    'request_id', v_request_id,
    'attempt_id', p_attempt_id,
    'profile_id', v_profile_id,
    'status', 'pending'
  );
end;
$function$;

-- Helper: is_reassessment_allowed(profile_id, attempt_id) — true when the
-- learner has a completed, not-yet-passed attempt with no pending request.
-- Fixed search_path; non-recursive.
create or replace function public.is_reassessment_allowed(
  p_profile_id uuid,
  p_attempt_id uuid
)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.assessment_attempts att
    where att.id = is_reassessment_allowed.p_attempt_id
      and att.profile_id = is_reassessment_allowed.p_profile_id
      and att.completed_at is not null
      and att.passed = false
      and not exists (
        select 1 from public.reassessment_requests rr
        where rr.attempt_id = att.id
          and rr.status = 'pending'
      )
  );
end;
$function$;
