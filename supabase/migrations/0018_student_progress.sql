-- Phase 8: Student learning portal and progress
-- Migration 0018: lesson completion tracking, module/course progress rollups
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Helper: current_user_has_any_role(role_codes text[]) — non-recursive, fixed search_path.
-- True when the authenticated user holds at least one of the given role codes.
create or replace function public.current_user_has_any_role(role_codes text[])
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.profile_id = auth.uid()
      and r.code = any(role_codes)
  );
end;
$function$;

-- Lesson completion records. A learner completes a lesson once.
create table if not exists public.lesson_completions (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (profile_id, lesson_id)
);

comment on table public.lesson_completions is 'Records when a learner marks a lesson as complete (draft/offline).';

-- Deny-by-default: enable RLS.
alter table public.lesson_completions enable row level security;

-- Learners may select/insert/update their own completion rows, but only when they
-- hold an active enrolment for the programme that owns the lesson's course.
create policy lesson_completions_select_own
  on public.lesson_completions for select
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = lesson_completions.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy lesson_completions_insert_own
  on public.lesson_completions for insert
  to authenticated
  with check (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = lesson_completions.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy lesson_completions_update_own
  on public.lesson_completions for update
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = lesson_completions.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  )
  with check (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = lesson_completions.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

-- Staff manage all lesson completions.
create policy lesson_completions_manage_staff
  on public.lesson_completions for all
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

-- Rollup view: module completion progress per learner per module.
create or replace view public.module_progress as
select
  e.profile_id,
  m.id as module_id,
  count(l.id) filter (where lc.id is not null) as completed_count,
  count(l.id) as total_count,
  case when count(l.id) = 0 then 0
       round(100.0 * count(l.id) filter (where lc.id is not null) / count(l.id), 2)
  end as progress_pct
from public.enrolments e
join public.courses c on c.programme_id = e.programme_id
join public.modules m on m.course_id = c.id
join public.lessons l on l.module_id = m.id
left join public.lesson_completions lc
  on lc.lesson_id = l.id and lc.profile_id = e.profile_id
where e.status = 'active'
group by e.profile_id, m.id;

comment on view public.module_progress is 'Per-learner, per-module lesson completion progress rollup (draft/offline).';

-- Rollup view: course completion progress per learner per course.
create or replace view public.course_progress as
select
  e.profile_id,
  c.id as course_id,
  count(l.id) filter (where lc.id is not null) as completed_count,
  count(l.id) as total_count,
  case when count(l.id) = 0 then 0
       round(100.0 * count(l.id) filter (where lc.id is not null) / count(l.id), 2)
  end as progress_pct
from public.enrolments e
join public.courses c on c.programme_id = e.programme_id
join public.modules m on m.course_id = c.id
join public.lessons l on l.module_id = m.id
left join public.lesson_completions lc
  on lc.lesson_id = l.id and lc.profile_id = e.profile_id
where e.status = 'active'
group by e.profile_id, c.id;

comment on view public.course_progress is 'Per-learner, per-course lesson completion progress rollup (draft/offline).';

-- Helper: lesson_is_completed(profile_id, lesson_id) — non-recursive, fixed search_path.
create or replace function public.lesson_is_completed(profile_id uuid, lesson_id uuid)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.lesson_completions lc
    where lc.profile_id = lesson_is_completed.profile_id
      and lc.lesson_id = lesson_is_completed.lesson_id
  );
end;
$function$;

-- Helper: module_progress_pct(profile_id, module_id) — non-recursive, fixed search_path.
create or replace function public.module_progress_pct(profile_id uuid, module_id uuid)
returns numeric
language plpgsql
stable
set search_path = public, pg_temp
as $function$
declare
  total int;
  completed int;
begin
  select count(l.id), count(lc.id)
  into total, completed
  from public.lessons l
  left join public.lesson_completions lc
    on lc.lesson_id = l.id and lc.profile_id = module_progress_pct.profile_id
  where l.module_id = module_progress_pct.module_id;

  if total = 0 then
    return 0;
  end if;
  return round(100.0 * completed / total, 2);
end;
$function$;

-- Helper: course_progress_pct(profile_id, course_id) — non-recursive, fixed search_path.
create or replace function public.course_progress_pct(profile_id uuid, course_id uuid)
returns numeric
language plpgsql
stable
set search_path = public, pg_temp
as $function$
declare
  total int;
  completed int;
begin
  select count(l.id), count(lc.id)
  into total, completed
  from public.lessons l
  join public.modules m on m.id = l.module_id
  left join public.lesson_completions lc
    on lc.lesson_id = l.id and lc.profile_id = course_progress_pct.profile_id
  where m.course_id = course_progress_pct.course_id;

  if total = 0 then
    return 0;
  end if;
  return round(100.0 * completed / total, 2);
end;
$function$;
