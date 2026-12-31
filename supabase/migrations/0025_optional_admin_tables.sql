-- Phase 10: Optional administrative tables (draft/offline)
-- Migration 0025: payments, reconciliation, settings, certificates tables
-- PENDING USER APPROVAL — DO NOT APPLY TO SUPABASE DIRECTLY.
-- Review in the SQL Editor of project fvvwiuxgxrqhcarmymyj before applying.
-- These tables are intentionally absent from the current schema; the admin
-- Payments, Reconciliation, Settings, and Certificates pages show accurate
-- limitation notices until these tables (and their RLS policies) are created.

-- 1. payments table — records payment transactions (e.g. Flutterwave).
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  profile_id uuid references public.profiles(id) on delete set null,
  programme_id uuid references public.programmes(id) on delete set null,
  amount_cents integer not null,
  currency text not null default 'NGN',
  status text not null default 'pending', -- pending, successful, failed, refunded
  provider text not null default 'flutterwave',
  provider_reference text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.payments is 'Payment transaction records. Verified server-side via webhook signature; frontend must never be trusted for payment status.';
comment on column public.payments.reference is 'Unique payment reference (merchant reference).';
comment on column public.payments.status is 'Payment lifecycle status.';

-- 2. reconciliation table — payment reconciliation records.
create table if not exists public.reconciliation (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid references public.payments(id) on delete cascade,
  reference text not null unique,
  amount_cents integer not null,
  currency text not null default 'NGN',
  status text not null default 'unmatched', -- unmatched, matched, disputed
  reconciled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.reconciliation is 'Payment reconciliation ledger. Depends on public.payments existing first.';

-- 3. settings table — key/value institution-wide settings store.
create table if not exists public.settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value jsonb not null default '{}'::jsonb,
  description text,
  updated_at timestamptz not null default now()
);

comment on table public.settings is 'Institution-wide key/value settings store.';

-- 4. certificates table — officially issued learner certificates (distinct from portfolio items).
create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete set null,
  programme_id uuid references public.programmes(id) on delete set null,
  title text not null,
  description text,
  issued_at timestamptz not null default now(),
  is_revoked boolean not null default false,
  revoked_at timestamptz,
  qr_payload text,
  certificate_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.certificates is 'Officially issued learner certificates. Distinct from public.portfolio_items which are learner-curated artifacts.';
comment on column public.certificates.qr_payload is 'Signed payload embedded in the certificate QR code.';
comment on column public.certificates.is_revoked is 'Whether the certificate has been revoked.';

-- Indexes
create index if not exists payments_profile_id_idx on public.payments (profile_id);
create index if not exists payments_status_idx on public.payments (status);
create index if not exists payments_reference_idx on public.payments (reference);
create index if not exists reconciliation_payment_id_idx on public.reconciliation (payment_id);
create index if not exists settings_key_idx on public.settings (key);
create index if not exists certificates_profile_id_idx on public.certificates (profile_id);
create index if not exists certificates_programme_id_idx on public.certificates (programme_id);
create index if not exists certificates_is_revoked_idx on public.certificates (is_revoked);

-- Deny-by-default: enable RLS.
alter table public.payments enable row level security;
alter table public.reconciliation enable row level security;
alter table public.settings enable row level security;
alter table public.certificates enable row level security;

-- Staff-only access policies for all four tables.
create policy payments_select_staff
  on public.payments for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

create policy payments_manage_staff
  on public.payments for all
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

create policy reconciliation_select_staff
  on public.reconciliation for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

create policy reconciliation_manage_staff
  on public.reconciliation for all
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

create policy settings_select_staff
  on public.settings for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

create policy settings_manage_staff
  on public.settings for all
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

create policy certificates_select_staff
  on public.certificates for select
  to authenticated
  using (
    exists (
      select 1 from public.user_roles ur
      join public.roles r on r.id = ur.role_id
      where ur.profile_id = auth.uid()
        and r.code in ('super_administrator','registrar','academic_director','programme_coordinator','student_support_officer')
    )
  );

create policy certificates_manage_staff
  on public.certificates for all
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
