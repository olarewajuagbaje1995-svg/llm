-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0006: audit_logs
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- Immutable audit trail for security-relevant actions.

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references auth.users(id) on delete set null,
  action text not null,
  target_table text,
  target_id uuid,
  metadata jsonb,
  ip_address text,
  user_agent text,
  created_at timestamptz not null default now()
);

comment on table public.audit_logs is 'Immutable audit trail for security-relevant actions (draft/offline).';
comment on column public.audit_logs.action is 'Canonical action name, e.g. profiles.update, certificates.issue, payments.reconcile.';
comment on column public.audit_logs.metadata is 'Additional structured context for the audited action.';

-- Indexes
create index if not exists audit_logs_actor_id_idx on public.audit_logs (actor_id);
create index if not exists audit_logs_created_at_idx on public.audit_logs (created_at desc);
create index if not exists audit_logs_target_idx on public.audit_logs (target_table, target_id);

-- Deny-by-default: enable RLS.
alter table public.audit_logs enable row level security;

-- Explicit per-operation policies.
-- Audit logs are append-only for authenticated actors who can read their own actions.
create policy audit_logs_insert_authenticated
  on public.audit_logs for insert
  to authenticated
  with check ( actor_id = auth.uid() );

create policy audit_logs_select_owner
  on public.audit_logs for select
  to authenticated
  using ( actor_id = auth.uid() );

create policy audit_logs_select_staff
  on public.audit_logs for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','quality_assurance_officer')
    )
  );

-- No UPDATE or DELETE policy on audit_logs: entries are immutable once written.

-- Helper: audit_logs.can_manage(actor_id) — non-recursive, fixed search_path.
create or replace function public.can_manage_audit_logs()
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.profile_id = auth.uid()
      and r.code in ('super_administrator','registrar')
  );
end;
$function$;
