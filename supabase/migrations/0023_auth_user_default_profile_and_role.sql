-- Phase 2: Supabase foundation, identity and authorisation
-- Migration 0023: default profile + student role on sign-up
--
-- Problem: nothing creates a public.profiles row or assigns a default role when a
-- new auth user signs up. As a result current_user_role_codes() returns no role
-- codes for freshly-registered users, so role-gated routes (e.g. /student) redirect
-- them to /unauthorized (empty roleCodes) and they can never self-recover.
--
-- Fix (idempotent, safe to re-run):
--   1. Seed platform roles, including the default 'student' role.
--   2. Add an on_auth_user_created trigger on auth.users that creates a profile
--      and assigns the default 'student' role to every new user.
--   3. Provide a backfill/verification statement for an existing user (see below).

-- 1. Seed platform roles (idempotent).
insert into public.roles (code, label, description, is_system)
values
  ('student', 'Student', 'Enrolled learner', true),
  ('super_administrator', 'Super Administrator', 'Platform super administrator', true),
  ('registrar', 'Registrar', 'Registrar / admissions officer', true),
  ('academic_director', 'Academic Director', 'Academic director', true),
  ('programme_coordinator', 'Programme Coordinator', 'Programme coordinator', true),
  ('student_support_officer', 'Student Support Officer', 'Student support officer', true)
on conflict (code) do nothing;

-- 2. Helper: ensure a profile exists for an auth user.
create or replace function public.ensure_profile_for_user(p_user_id uuid)
returns uuid
language plpgsql
search_path: public, pg_temp
as $function$
begin
  insert into public.profiles (id, email)
  select p_user_id, au.email
  from auth.users au
  where au.id = p_user_id
  on conflict (id) do nothing;
  return p_user_id;
end;
$function$;

-- 3. Trigger function: runs for each new auth user. SECURITY DEFINER so the
--    inserts into profiles / user_roles bypass RLS (a brand-new user has no role
--    yet and could not insert their own user_roles row under the staff-only
--    user_roles_insert_staff policy).
create or replace function public.handle_on_auth_user_created()
returns trigger
language plpgsql
search_path: public, pg_temp
security definer
as $function$
begin
  perform public.ensure_profile_for_user(new.id);

  -- Assign default 'student' role (idempotent via unique (profile_id, role_id)).
  insert into public.user_roles (profile_id, role_id)
  select new.id, r.id
  from public.roles r
  where r.code = 'student'
  on conflict (profile_id, role_id) do nothing;

  return new;
end;
$function$;

-- 4. Attach (or re-attach) the trigger to auth.users.
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_on_auth_user_created();

-- ============================================================================
-- Backfill / verification for an existing user (run once per affected user):
--
-- Replace <user_id> with the target auth.users id, e.g.
--   e3604b48-0077-4ba0-851b-f69eef29c7af
--
-- Verify current state:
--   select au.id, au.email, p.id as has_profile, r.code as role_code
--   from auth.users au
--   left join public.profiles p on p.id = au.id
--   left join public.user_roles ur on ur.profile_id = au.id
--   left join public.roles r on r.id = ur.role_id
--   where au.id = '<user_id>';
--
-- Backfill (create profile + assign student role if missing):
--   select public.ensure_profile_for_user('<user_id>'::uuid);
--   insert into public.user_roles (profile_id, role_id)
--   select '<user_id>'::uuid, r.id
--   from public.roles r
--   where r.code = 'student'
--   on conflict (profile_id, role_id) do nothing;
-- ============================================================================
