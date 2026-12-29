-- Phase 12: Final Project & Staff Reviews
-- Migration 0022: final projects and project reviews
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

create table if not exists public.final_projects (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'draft' check (status in ('draft','submitted','graded')),
  submission_url text,
  submitted_at timestamptz,
  graded_at timestamptz,
  grade int check (grade is null or (grade >= 0 and grade <= 100)),
  feedback text,
  assessor_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.final_projects is 'Learner final professional projects submitted for human assessment (draft/offline).';

create table if not exists public.final_project_reviews (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.final_projects(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  review_type text not null default 'formative' check (review_type in ('formative','summative')),
  criteria_scores jsonb not null default '{}'::jsonb,
  overall_score int check (overall_score is null or (overall_score >= 0 and overall_score <= 100)),
  comments text,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.final_project_reviews is 'Human assessor reviews of learner final projects (draft/offline).';

create index if not exists final_projects_profile_idx on public.final_projects (profile_id);
create index if not exists final_projects_assessor_idx on public.final_projects (assessor_id);
create index if not exists final_project_reviews_project_idx on public.final_project_reviews (project_id);

alter table public.final_projects enable row level security;
alter table public.final_project_reviews enable row level security;

drop policy if exists final_projects_select_owner on public.final_projects;
create policy final_projects_select_owner
  on public.final_projects for select
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1 from public.enrolments e
      where e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

drop policy if exists final_projects_insert_owner on public.final_projects;
create policy final_projects_insert_owner
  on public.final_projects for insert
  to authenticated
  with check (
    profile_id = auth.uid()
    and status = 'draft'
    and exists (
      select 1 from public.enrolments e
      where e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

drop policy if exists final_projects_update_owner on public.final_projects;
create policy final_projects_update_owner
  on public.final_projects for update
  to authenticated
  using (
    profile_id = auth.uid()
    and status = 'draft'
    and exists (
      select 1 from public.enrolments e
      where e.profile_id = auth.uid()
        and e.status = 'active'
    )
  )
  with check (
    profile_id = auth.uid()
    and status in ('draft','submitted')
    and exists (
      select 1 from public.enrolments e
      where e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

drop policy if exists final_projects_manage_staff on public.final_projects;
create policy final_projects_manage_staff
  on public.final_projects for all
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

drop policy if exists final_project_reviews_select_owner on public.final_project_reviews;
create policy final_project_reviews_select_owner
  on public.final_project_reviews for select
  to authenticated
  using (
    exists (
      select 1 from public.final_projects fp
      where fp.id = final_project_reviews.project_id
        and fp.profile_id = auth.uid()
    )
  );

drop policy if exists final_project_reviews_manage_staff on public.final_project_reviews;
create policy final_project_reviews_manage_staff
  on public.final_project_reviews for all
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

create or replace function public.submit_final_project(
  p_project_id uuid
)
returns jsonb
language plpgsql
volatile
set search_path = public, pg_temp
as $function$
declare
  v_submitted_at timestamptz;
begin
  update public.final_projects
  set status = 'submitted',
      submitted_at = coalesce(submitted_at, now()),
      updated_at = now()
  where id = p_project_id
    and profile_id = auth.uid()
    and status = 'draft'
  returning submitted_at into v_submitted_at;

  if not found then
    raise exception 'Draft final project % not found or not owned by current user', p_project_id;
  end if;

  return jsonb_build_object(
    'project_id', p_project_id,
    'status', 'submitted',
    'submitted_at', v_submitted_at
  );
end;
$function$;

create or replace function public.assign_reviewer(
  p_project_id uuid,
  p_reviewer_id uuid
)
returns jsonb
language plpgsql
volatile
set search_path = public, pg_temp
as $function$
begin
  if not public.current_user_has_any_role(
    array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
  ) then
    raise exception 'Not authorized to assign reviewers';
  end if;

  update public.final_projects
  set assessor_id = p_reviewer_id,
      updated_at = now()
  where id = p_project_id;

  if not found then
    raise exception 'Final project % not found', p_project_id;
  end if;

  return jsonb_build_object(
    'project_id', p_project_id,
    'assessor_id', p_reviewer_id
  );
end;
$function$;

create or replace function public.record_project_review(
  p_project_id uuid,
  p_criteria_scores jsonb,
  p_overall_score int,
  p_comments text
)
returns jsonb
language plpgsql
volatile
set search_path = public, pg_temp
as $function$
begin
  if not public.current_user_has_any_role(
    array['super_administrator','registrar','academic_director','programme_coordinator','student_support_officer']
  ) then
    raise exception 'Not authorized to record project reviews';
  end if;

  if p_overall_score is not null and (p_overall_score < 0 or p_overall_score > 100) then
    raise exception 'Overall score must be between 0 and 100';
  end if;

  if not exists (select 1 from public.final_projects where id = p_project_id) then
    raise exception 'Final project % not found', p_project_id;
  end if;

  insert into public.final_project_reviews (
    project_id, reviewer_id, review_type, criteria_scores, overall_score,
    comments, submitted_at, created_at, updated_at
  )
  values (
    p_project_id, auth.uid(), 'summative', coalesce(p_criteria_scores, '{}'::jsonb), p_overall_score,
    p_comments, now(), now(), now()
  );

  update public.final_projects
  set status = 'graded',
      grade = p_overall_score,
      feedback = p_comments,
      assessor_id = coalesce(assessor_id, auth.uid()),
      graded_at = now(),
      updated_at = now()
  where id = p_project_id;

  return jsonb_build_object(
    'project_id', p_project_id,
    'status', 'graded',
    'grade', p_overall_score
  );
end;
$function$;

create or replace function public.is_final_project_submitted(
  p_profile_id uuid
)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.final_projects fp
    where fp.profile_id = p_profile_id
      and fp.status in ('submitted','graded')
  );
end;
$function$;
