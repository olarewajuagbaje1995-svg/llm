-- Phase 9: Student announcements
-- Migration 0024: announcements table with published-state gating
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Announcements published to the student portal.
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  summary text,
  body text not null,
  category text not null default 'operations',
  published_at timestamptz not null default now(),
  pinned boolean not null default false,
  is_published boolean not null default false,
  author_name text,
  programme_title text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.announcements is 'Student portal announcements, gated by is_published (draft/offline).';
comment on column public.announcements.is_published is 'Only published announcements are visible to students.';
comment on column public.announcements.published_at is 'Scheduled publication timestamp.';

-- Indexes
create index if not exists announcements_is_published_idx on public.announcements (is_published);
create index if not exists announcements_published_at_idx on public.announcements (published_at desc);
create index if not exists announcements_category_idx on public.announcements (category);

-- Deny-by-default: enable RLS.
alter table public.announcements enable row level security;

-- Students can view published announcements.
create policy announcements_select_published
  on public.announcements for select
  to authenticated
  using (
    is_published = true
  );

-- Staff manage all announcements.
create policy announcements_manage_staff
  on public.announcements for all
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

-- Helper: announcement_is_published(id) — non-recursive, fixed search_path.
create or replace function public.announcement_is_published(announcement_id uuid)
returns boolean
language plpgsql
stable
set search_path = public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.announcements a
    where a.id = announcement_is_published.announcement_id
      and a.is_published = true
  );
end;
$function$;
