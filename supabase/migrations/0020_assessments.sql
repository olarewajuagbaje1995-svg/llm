-- Phase 10: Assessments and three-scenario engine
-- Migration 0020: assessments, scenarios, attempts, answers
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

create table if not exists public.assessments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  module_id uuid references public.modules(id) on delete set null,
  title text not null,
  description text,
  pass_threshold_pct int not null default 70 check (pass_threshold_pct between 0 and 100),
  max_attempts int not null default 3 check (max_attempts >= 1),
  position int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.assessments is 'Course/module assessments (draft/offline).';

create table if not exists public.assessment_scenarios (
  id uuid primary key default gen_random_uuid(),
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  title text not null,
  prompt text not null,
  scenario_type text not null check (scenario_type in ('multiple_choice','short_answer','case_study')),
  points int not null default 1 check (points >= 1),
  position int not null default 0,
  answer_key jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.assessment_scenarios is 'Scenario prompts within an assessment (draft/offline).';
comment on column public.assessment_scenarios.answer_key is 'Scoring key for the scenario — hidden from learners.';

create table if not exists public.assessment_attempts (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  assessment_id uuid not null references public.assessments(id) on delete cascade,
  attempt_number int not null default 1 check (attempt_number >= 1),
  started_at timestamptz not null default now(),
  completed_at timestamptz,
  score_pct int check (score_pct is null or score_pct between 0 and 100),
  passed boolean not null default false,
  unique (profile_id, assessment_id, attempt_number)
);

comment on table public.assessment_attempts is 'Learner assessment attempts (draft/offline).';

create table if not exists public.assessment_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.assessment_attempts(id) on delete cascade,
  scenario_id uuid not null references public.assessment_scenarios(id) on delete cascade,
  answer text,
  scored boolean not null default false,
  points_earned int not null default 0 check (points_earned >= 0),
  unique (attempt_id, scenario_id)
);

comment on table public.assessment_answers is 'Learner answers recorded during an assessment attempt (draft/offline).';

create index if not exists assessments_course_idx on public.assessments (course_id);
create index if not exists assessment_scenarios_assessment_idx on public.assessment_scenarios (assessment_id);
create index if not exists assessment_attempts_profile_assessment_idx
  on public.assessment_attempts (profile_id, assessment_id);
create index if not exists assessment_answers_attempt_idx on public.assessment_answers (attempt_id);

alter table public.assessments enable row level security;
alter table public.assessment_scenarios enable row level security;
alter table public.assessment_attempts enable row level security;
alter table public.assessment_answers enable row level security;

drop policy if exists assessments_select_public on public.assessments;
create policy assessments_select_public
  on public.assessments for select
  to authenticated
  using (
    exists (
      select 1
      from public.courses c
      left join public.modules m on m.id = assessments.module_id
      where c.id = assessments.course_id
        and c.status = 'published'
        and (m.id is null or m.course_id = assessments.course_id)
    )
  );

drop policy if exists assessments_manage_staff on public.assessments;
create policy assessments_manage_staff
  on public.assessments for all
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

drop policy if exists assessment_scenarios_select_learner on public.assessment_scenarios;
create policy assessment_scenarios_select_learner
  on public.assessment_scenarios for select
  to authenticated
  using (
    exists (
      select 1
      from public.assessments a
      join public.courses c on c.id = a.course_id
      where a.id = assessment_scenarios.assessment_id
        and c.status = 'published'
    )
  );

drop policy if exists assessment_scenarios_manage_staff on public.assessment_scenarios;
create policy assessment_scenarios_manage_staff
  on public.assessment_scenarios for all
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

revoke all on table public.assessment_scenarios from authenticated;
grant select (
  id, assessment_id, title, prompt, scenario_type, points, position,
  created_at, updated_at
) on public.assessment_scenarios to authenticated;

drop policy if exists assessment_attempts_select_own on public.assessment_attempts;
create policy assessment_attempts_select_own
  on public.assessment_attempts for select
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1
      from public.assessments a
      join public.courses c on c.id = a.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where a.id = assessment_attempts.assessment_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

drop policy if exists assessment_attempts_insert_own on public.assessment_attempts;
create policy assessment_attempts_insert_own
  on public.assessment_attempts for insert
  to authenticated
  with check (
    profile_id = auth.uid()
    and exists (
      select 1
      from public.assessments a
      join public.courses c on c.id = a.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where a.id = assessment_attempts.assessment_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

drop policy if exists assessment_attempts_update_own on public.assessment_attempts;
create policy assessment_attempts_update_own
  on public.assessment_attempts for update
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1
      from public.assessments a
      join public.courses c on c.id = a.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where a.id = assessment_attempts.assessment_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  )
  with check (
    profile_id = auth.uid()
    and exists (
      select 1
      from public.assessments a
      join public.courses c on c.id = a.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where a.id = assessment_attempts.assessment_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

drop policy if exists assessment_attempts_manage_staff on public.assessment_attempts;
create policy assessment_attempts_manage_staff
  on public.assessment_attempts for all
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

drop policy if exists assessment_answers_select_own on public.assessment_answers;
create policy assessment_answers_select_own
  on public.assessment_answers for select
  to authenticated
  using (
    exists (
      select 1
      from public.assessment_attempts att
      where att.id = assessment_answers.attempt_id
        and att.profile_id = auth.uid()
    )
  );

drop policy if exists assessment_answers_insert_own on public.assessment_answers;
create policy assessment_answers_insert_own
  on public.assessment_answers for insert
  to authenticated
  with check (
    exists (
      select 1
      from public.assessment_attempts att
      where att.id = assessment_answers.attempt_id
        and att.profile_id = auth.uid()
        and att.completed_at is null
    )
  );

drop policy if exists assessment_answers_update_own on public.assessment_answers;
create policy assessment_answers_update_own
  on public.assessment_answers for update
  to authenticated
  using (
    exists (
      select 1
      from public.assessment_attempts att
      where att.id = assessment_answers.attempt_id
        and att.profile_id = auth.uid()
        and att.completed_at is null
    )
  )
  with check (
    exists (
      select 1
      from public.assessment_attempts att
      where att.id = assessment_answers.attempt_id
        and att.profile_id = auth.uid()
        and att.completed_at is null
    )
  );

drop policy if exists assessment_answers_manage_staff on public.assessment_answers;
create policy assessment_answers_manage_staff
  on public.assessment_answers for all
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

create or replace function public.submit_assessment(p_attempt_id uuid)
returns jsonb
language plpgsql
volatile
set search_path = public, pg_temp
as $function$
declare
  v_assessment_id uuid;
  v_profile_id uuid;
  v_pass_threshold int;
  v_total_points int;
  v_earned_points int;
  v_score_pct int;
  v_passed boolean;
  v_is_staff boolean;
begin
  select att.profile_id, att.assessment_id
  into v_profile_id, v_assessment_id
  from public.assessment_attempts att
  where att.id = p_attempt_id;

  if not found then
    raise exception 'Assessment attempt % not found', p_attempt_id;
  end if;

  v_is_staff := public.current_user_has_any_role(
    array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
  );

  if v_profile_id <> auth.uid() and not v_is_staff then
    raise exception 'Not authorized to submit attempt %', p_attempt_id;
  end if;

  select a.pass_threshold_pct
  into v_pass_threshold
  from public.assessments a
  where a.id = v_assessment_id;

  select
    coalesce(sum(s.points), 0),
    coalesce(sum(least(ans.points_earned, s.points)), 0)
  into v_total_points, v_earned_points
  from public.assessment_scenarios s
  left join public.assessment_answers ans
    on ans.scenario_id = s.id
   and ans.attempt_id = p_attempt_id
  where s.assessment_id = v_assessment_id;

  if v_total_points = 0 then
    v_score_pct := 0;
  else
    v_score_pct := round(100.0 * v_earned_points / v_total_points)::int;
  end if;

  v_passed := v_score_pct >= coalesce(v_pass_threshold, 70);

  update public.assessment_attempts
  set completed_at = coalesce(completed_at, now()),
      score_pct = v_score_pct,
      passed = v_passed
  where id = p_attempt_id;

  return jsonb_build_object(
    'attempt_id', p_attempt_id,
    'score_pct', v_score_pct,
    'passed', v_passed,
    'pass_threshold_pct', coalesce(v_pass_threshold, 70),
    'total_points', v_total_points,
    'earned_points', v_earned_points
  );
end;
$function$;

create or replace function public.is_assessment_passed(
  p_profile_id uuid,
  p_assessment_id uuid
)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1
    from public.assessment_attempts att
    where att.profile_id = p_profile_id
      and att.assessment_id = p_assessment_id
      and att.passed
  );
end;
$function$;
