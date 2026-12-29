-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0004: staff_profiles
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- links each auth.users record to a staff/employee profile.

create table if not exists public.staff_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null,
  staff_id text unique not null,
  role_code text not null,
  department text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.staff_profiles is 'Staff identity profile linked to Supabase Auth (draft/offline).';
comment on column public.staff_profiles.role_code is 'Business role designation (informational; authorisation comes from public.user_roles / public.roles).';

-- Indexes
create index if not exists staff_profiles_email_idx on public.staff_profiles (email);
create index if not exists staff_profiles_staff_id_idx on public.staff_profiles (staff_id);
create index if not exists staff_profiles_is_active_idx on public.staff_profiles (is_active);

-- Deny-by-default: enable RLS.
alter table public.staff_profiles enable row level security;

-- Explicit per-operation policies.
create policy staff_profiles_select_owner
  on public.staff_profiles for select
  to authenticated
  using ( auth.uid() = id );

create policy staff_profiles_select_staff
  on public.staff_profiles for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director')
    )
  );

create policy staff_profiles_insert_admin
  on public.staff_profiles for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

create policy staff_profiles_update_admin
  on public.staff_profiles for update
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );

create policy staff_profiles_delete_admin
  on public.staff_profiles for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator')
    )
  );
