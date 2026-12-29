-- Phase 5: Dynamic admin academic content builder
-- Migration 0010: programmes
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.
--
-- NOTE: programmes is referenced by cohorts (0007). In a live migration run,
-- this table should exist before cohorts. These files are draft/offline and
-- are not applied to any remote database.

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text,
  category text,
  level text,
  duration text,
  instructor text,
  price integer,
  currency text default 'NGN',
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  thumbnail text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.programmes is 'Academic programmes offered by IDPPAG Academy (draft/offline).';
comment on column public.programmes.slug is 'Machine-readable programme identifier, e.g. data-protection-privacy.';
comment on column public.programmes.status is 'draft = editing, published = visible to public/students, archived = retired.';

-- Indexes
create index if not exists programmes_slug_idx on public.programmes (slug);
create index if not exists programmes_status_idx on public.programmes (status);
create index if not exists programmes_category_idx on public.programmes (category);

-- Deny-by-default: enable RLS.
alter table public.programmes enable row level security;

-- Explicit per-operation policies.
-- Programmes are readable by everyone when published.
create policy programmes_select_public
  on public.programmes for select
  to authenticated
  using ( status = 'published' );

-- Staff can read all programmes (including drafts).
create policy programmes_select_staff
  on public.programmes for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff insert programmes.
create policy programmes_insert_staff
  on public.programmes for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Staff update programmes.
create policy programmes_update_staff
  on public.programmes for update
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

-- Staff delete programmes.
create policy programmes_delete_staff
  on public.programmes for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

-- Helper: programmes.is_published(programme_id) — non-recursive, fixed search_path.
create or replace function public.programme_is_published(programme_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.programmes
    where id = programme_id
      and status = 'published'
  );
end;
$function$;
