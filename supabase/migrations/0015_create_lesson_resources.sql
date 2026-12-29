-- Phase 5: Dynamic admin academic content builder
-- Migration 0015: lesson_resources
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Lesson resources are supplementary assets (PDFs, slides, images, audio, links)
-- attached to a lesson.
create table if not exists public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  title text not null,
  resource_type text not null check (
    resource_type in ('pdf', 'slide', 'image', 'audio', 'external_link')
  ),
  url text not null,
  created_at timestamptz not null default now()
);

comment on table public.lesson_resources is 'Supplementary resources attached to lessons (draft/offline).';
comment on column public.lesson_resources.resource_type is 'Type of resource file or link.';
comment on column public.lesson_resources.url is 'Public URL or storage path of the resource.';

-- Indexes
create index if not exists lesson_resources_lesson_id_idx on public.lesson_resources (lesson_id);

-- Deny-by-default: enable RLS.
alter table public.lesson_resources enable row level security;

-- Explicit per-operation policies.
-- Resources are readable by everyone when their lesson/module/course/programme are published.
create policy lesson_resources_select_public
  on public.lesson_resources for select
  to authenticated
  using (
    exists (
      select 1 from public.lessons l
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.programmes p on p.id = c.programme_id
      where l.id = lesson_resources.lesson_id
        and c.status = 'published'
        and p.status = 'published'
    )
  );

-- Staff can read all resources.
create policy lesson_resources_select_staff
  on public.lesson_resources for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff insert resources.
create policy lesson_resources_insert_staff
  on public.lesson_resources for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff update resources.
create policy lesson_resources_update_staff
  on public.lesson_resources for update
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

-- Staff delete resources.
create policy lesson_resources_delete_staff
  on public.lesson_resources for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );
