-- Phase 5: Dynamic admin academic content builder
-- Migration 0014: lessons
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Lessons are the atomic units of learning content within a module.
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.modules(id) on delete cascade,
  title text not null,
  slug text not null,
  lesson_type text not null check (
    lesson_type in (
      'video', 'rich_text', 'pdf', 'slide', 'audio', 'image', 'external_link'
    )
  ),
  content jsonb not null default '{}'::jsonb,
  duration_minutes integer,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (module_id, slug)
);

comment on table public.lessons is 'Learning content items within a module (draft/offline).';
comment on column public.lessons.lesson_type is 'Type of lesson content: video, rich_text, pdf, slide, audio, image, external_link.';
comment on column public.lessons.content is 'Structured content payload specific to the lesson type.';
comment on column public.lessons.position is 'Display order of the lesson within the module.';

-- Indexes
create index if not exists lessons_module_id_idx on public.lessons (module_id);
create index if not exists lessons_module_position_idx on public.lessons (module_id, position);
create index if not exists lessons_lesson_type_idx on public.lessons (lesson_type);

-- Deny-by-default: enable RLS.
alter table public.lessons enable row level security;

-- Explicit per-operation policies.
-- Lessons are readable by everyone when their module/course/programme are published.
create policy lessons_select_public
  on public.lessons for select
  to authenticated
  using (
    exists (
      select 1 from public.modules m
      join public.courses c on c.id = m.course_id
      join public.programmes p on p.id = c.programme_id
      where m.id = lessons.module_id
        and c.status = 'published'
        and p.status = 'published'
    )
  );

-- Staff can read all lessons.
create policy lessons_select_staff
  on public.lessons for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff insert lessons.
create policy lessons_insert_staff
  on public.lessons for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff update lessons.
create policy lessons_update_staff
  on public.lessons for update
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

-- Staff delete lessons.
create policy lessons_delete_staff
  on public.lessons for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

-- Helper: lesson_is_published(lesson_id) — non-recursive, fixed search_path.
create or replace function public.lesson_is_published(lesson_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.lessons l
    join public.modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    join public.programmes p on p.id = c.programme_id
    where l.id = lesson_id
      and c.status = 'published'
      and p.status = 'published'
  );
end;
$function$;
