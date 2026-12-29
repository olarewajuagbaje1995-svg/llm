-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0005: user_roles
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- Junction table assigning roles to profiles.

create table if not exists public.user_roles (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_by uuid references auth.users(id),
  assigned_at timestamptz not null default now(),
  unique (profile_id, role_id)
);

comment on table public.user_roles is 'Many-to-many assignment of roles to profiles (draft/offline).';
comment on column public.user_roles.assigned_by is 'The auth.users id of the administrator who made the assignment.';

-- Indexes
create index if not exists user_roles_profile_id_idx on public.user_roles (profile_id);
create index if not exists user_roles_role_id_idx on public.user_roles (role_id);
create index if not exists user_roles_assigned_by_idx on public.user_roles (assigned_by);

-- Deny-by-default: enable RLS.
alter table public.user_roles enable row level security;

-- Explicit per-operation policies.
-- Users can read their own role assignments.
create policy user_roles_select_owner
  on public.user_roles for select
  to authenticated
  using ( profile_id = auth.uid() );

-- Staff can read all assignments for administration.
create policy user_roles_select_staff
  on public.user_roles for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator')
    )
  );

-- Only privileged staff can insert/update/delete assignments.
create policy user_roles_insert_staff
  on public.user_roles for insert
  to authenticated
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director')
    )
  );

create policy user_roles_update_staff
  on public.user_roles for update
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director')
    )
  )
  with check (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director')
    )
  );

create policy user_roles_delete_staff
  on public.user_roles for delete
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar')
    )
  );
