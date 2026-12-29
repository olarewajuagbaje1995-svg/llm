-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0003: profiles
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- links each auth.users record to an identity profile.

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  student_id text unique,
  avatar_url text,
  phone text,
  timezone text default 'Africa/Lagos',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Student identity profile linked to Supabase Auth (draft/offline).';
comment on column public.profiles.student_id is 'Unique academy-issued student identifier.';

-- Indexes
create index if not exists profiles_email_idx on public.profiles (email);
create index if not exists profiles_student_id_idx on public.profiles (student_id);

-- Deny-by-default: enable RLS.
alter table public.profiles enable row level security;

-- Explicit per-operation policies.
-- Profiles are readable by the owner and by staff roles for administration.
create policy profiles_select_owner
  on public.profiles for select
  to authenticated
  using ( auth.uid() = id );

create policy profiles_select_staff
  on public.profiles for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

create policy profiles_insert_owner
  on public.profiles for insert
  to authenticated
  with check ( auth.uid() = id );

create policy profiles_update_owner
  on public.profiles for update
  to authenticated
  using ( auth.uid() = id )
  with check ( auth.uid() = id );

create policy profiles_delete_owner
  on public.profiles for delete
  to authenticated
  using ( auth.uid() = id );

-- Helper: profiles.is_mine(profile_id) — non-recursive, fixed search_path.
create or replace function public.is_my_profile(profile_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return auth.uid() = profile_id;
end;
$function$;
