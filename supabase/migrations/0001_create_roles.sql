-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0001: roles
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database is provisioned or altered by this file.

-- Roles table (least-privilege RBAC). Referenced by user_roles.
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  description text,
  is_system boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.roles is 'Platform roles for least-privilege RBAC (draft/offline).';
comment on column public.roles.code is 'Machine-readable role code, e.g. student, instructor, assessor, finance_officer, super_administrator.';
comment on column public.roles.is_system is 'True for platform-reserved roles that cannot be deleted through the UI.';

-- Indexes
create index if not exists roles_code_idx on public.roles (code);

-- Deny-by-default: enable RLS; no policies yet (explicit policies added in 0007).
alter table public.roles enable row level security;

-- Helper function: current_user_role_codes — non-recursive, fixed search_path.
create or replace function public.current_user_role_codes()
returns setof text
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return query
    select r.code
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.profile_id = auth.uid();
end;
$function$;

-- Deny direct execution of the helper from unauthenticated contexts via RLS on roles remains
-- in force; the helper reads user_roles (RLS-protected) so it inherits table-level security.
