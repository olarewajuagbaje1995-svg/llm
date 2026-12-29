-- Phase 9: Video playback tracking
-- Migration 0019: video playback progress
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Video playback progress per learner per lesson.
-- watch_seconds and duration_seconds are non-negative; completed is derived at
-- the 90% threshold by the record_video_playback RPC.
create table if not exists public.video_playback_progress (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  watch_seconds int not null default 0 check (watch_seconds >= 0),
  duration_seconds int not null default 0 check (duration_seconds >= 0),
  completed boolean not null default false,
  last_watched_at timestamptz not null default now(),
  unique (profile_id, lesson_id)
);

comment on table public.video_playback_progress is 'Per-learner, per-lesson video playback progress (draft/offline).';

-- Deny-by-default: enable RLS.
alter table public.video_playback_progress enable row level security;

-- Learners may select/insert/update their own playback rows, but only when they
-- hold an active enrolment for the programme that owns the lesson's course.
create policy video_playback_progress_select_own
  on public.video_playback_progress for select
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = video_playback_progress.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy video_playback_progress_insert_own
  on public.video_playback_progress for insert
  to authenticated
  with check (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = video_playback_progress.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

create policy video_playback_progress_update_own
  on public.video_playback_progress for update
  to authenticated
  using (
    profile_id = auth.uid()
    and exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.enrolments e on e.programme_id = c.programme_id
      where l.id = video_playback_progress.lesson_id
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
      where l.id = video_playback_progress.lesson_id
        and e.profile_id = auth.uid()
        and e.status = 'active'
    )
  );

-- Staff manage all video playback progress.
create policy video_playback_progress_manage_staff
  on public.video_playback_progress for all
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

-- Helper: video_playback_is_complete(profile_id, lesson_id) — non-recursive,
-- fixed search_path. True when a completed playback row exists for the learner/lesson.
create or replace function public.video_playback_is_complete(
  p_profile_id uuid,
  p_lesson_id uuid
)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.video_playback_progress vpp
    where vpp.profile_id = video_playback_is_complete.p_profile_id
      and vpp.lesson_id = video_playback_is_complete.p_lesson_id
      and vpp.completed
  );
end;
$function$;
