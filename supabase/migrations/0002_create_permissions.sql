-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0002: permissions
-- Forward-only. Draft/offline until a real Supabase project is linked.

-- Permissions table (granular capabilities referenced by user_permissions / roles if needed).
create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  label text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.permissions is 'Granular platform permissions (draft/offline).';
comment on column public.permissions.code is 'Machine-readable permission code, e.g. assessments.read, certificates.issue, payments.reconcile.';

-- Indexes
create index if not exists permissions_code_idx on public.permissions (code);

-- Deny-by-default: enable RLS; no policies yet (explicit policies added in 0007).
alter table public.permissions enable row level security;
