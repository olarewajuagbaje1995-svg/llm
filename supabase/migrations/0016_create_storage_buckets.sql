-- Phase 6: Secure media and resource management
-- Migration 0016: storage buckets, objects, versions, and submission files
-- Forward-only. Draft/offline until a real Supabase project is linked.
-- No remote/production database or storage bucket is provisioned or altered by
-- this file. Supabase Storage buckets themselves are created through the
-- Supabase platform/dashboard; this migration models their metadata and
-- entitlement layer in Postgres so the app can be developed and tested offline.

-- Allowed MIME types and size caps per bucket.
create table if not exists public.storage_buckets (
  id uuid primary key default gen_random_uuid(),
  bucket text not null unique,
  purpose text not null check (
    purpose in ('course_resources', 'learner_submissions', 'thumbnails_captions')
  ),
  allowed_mime_types text[] not null default '{}',
  max_file_size_bytes bigint not null default 0,
  created_at timestamptz not null default now()
);

comment on table public.storage_buckets is 'Metadata for private storage buckets (draft/offline model).';
comment on column public.storage_buckets.allowed_mime_types is 'MIME types permitted for upload into this bucket.';
comment on column public.storage_buckets.max_file_size_bytes is 'Maximum upload size in bytes for this bucket.';

-- Stored objects. Each object belongs to a bucket and may have many versions.
-- resource_id optionally anchors a course resource to this object.
create table if not exists public.storage_objects (
  id uuid primary key default gen_random_uuid(),
  bucket_id uuid not null references public.storage_buckets(id) on delete cascade,
  resource_id uuid references public.lesson_resources(id) on delete set null,
  object_name text not null,               -- random, unpredictable object name
  original_file_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  checksum text not null,                  -- sha256 of the object content
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  latest_version_id uuid,                  -- backfilled after first version
  unique (bucket_id, object_name)
);

comment on table public.storage_objects is 'Stored files with MIME/size validation and versioning (draft/offline model).';
comment on column public.storage_objects.object_name is 'Server-generated, unpredictable name used as the storage key.';
comment on column public.storage_objects.checksum is 'SHA-256 of the object content, used for integrity verification.';
comment on column public.storage_objects.resource_id is 'Lesson resource this object backs, if any.';

-- Immutable object versions. A new version is created on every upload/replace.
create table if not exists public.object_versions (
  id uuid primary key default gen_random_uuid(),
  object_id uuid not null references public.storage_objects(id) on delete cascade,
  version_number integer not null,
  bucket_id uuid not null references public.storage_buckets(id) on delete cascade,
  object_name text not null,
  mime_type text not null,
  size_bytes bigint not null,
  checksum text not null,
  storage_path text not null,              -- path/key used to address the object
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  unique (object_id, version_number)
);

comment on table public.object_versions is 'Immutable versions of stored objects; safe replacement preserves prior versions.';
comment on column public.object_versions.storage_path is 'Path/key used to address the object in the underlying storage bucket.';

-- Link learner submissions to stored files.
create table if not exists public.submission_files (
  id uuid primary key default gen_random_uuid(),
  submission_id text not null,             -- references the assessment/submission domain (phase 7+)
  object_id uuid not null references public.storage_objects(id) on delete cascade,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

comment on table public.submission_files is 'Files attached to learner submissions (draft/offline model).';

-- Indexes
create index if not exists storage_objects_bucket_idx on public.storage_objects (bucket_id);
create index if not exists storage_objects_resource_idx on public.storage_objects (resource_id);
create index if not exists storage_objects_latest_version_idx on public.storage_objects (latest_version_id);
create index if not exists object_versions_object_idx on public.object_versions (object_id);
create index if not exists object_versions_storage_path_idx on public.object_versions (storage_path);
create index if not exists submission_files_submission_idx on public.submission_files (submission_id);
create index if not exists submission_files_object_idx on public.submission_files (object_id);

-- Seed bucket metadata with MIME/size constraints.
insert into public.storage_buckets (bucket, purpose, allowed_mime_types, max_file_size_bytes) values
  ('course-resources', 'course_resources',
   ARRAY['application/pdf','image/jpeg','image/png','image/webp','audio/mpeg','audio/wav','video/mp4'],
   100 * 1024 * 1024),                                              -- 100 MB
  ('learner-submissions', 'learner_submissions',
   ARRAY['application/pdf','image/jpeg','image/png','text/plain','application/zip'],
   50 * 1024 * 1024),                                               -- 50 MB
  ('thumbnails-captions', 'thumbnails_captions',
   ARRAY['image/jpeg','image/png','image/webp','text/vtt','application/x-subrip'],
   10 * 1024 * 1024)                                                -- 10 MB
on conflict (bucket) do nothing;

-- Deny-by-default: enable RLS on all new tables.
alter table public.storage_buckets enable row level security;
alter table public.storage_objects enable row level security;
alter table public.object_versions enable row level security;
alter table public.submission_files enable row level security;

-- Bucket metadata is readable by everyone; staff manage bucket metadata.
create policy storage_buckets_select_all
  on public.storage_buckets for select
  to authenticated
  using (true);

create policy storage_buckets_manage_staff
  on public.storage_buckets for all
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

-- Objects: public can read the latest version of objects backing published
-- course resources; learners can read their own submission objects; staff
-- manage all objects.
create policy storage_objects_select_public
  on public.storage_objects for select
  to authenticated
  using (
    resource_id is not null
    and exists (
      select 1 from public.lesson_resources lr
      join public.lessons l on l.id = lr.lesson_id
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.programmes p on p.id = c.programme_id
      where lr.id = storage_objects.resource_id
        and c.status = 'published'
        and p.status = 'published'
    )
  );

create policy storage_objects_select_own_submission
  on public.storage_objects for select
  to authenticated
  using (
    exists (
      select 1 from public.submission_files sf
      where sf.object_id = storage_objects.id
        and sf.uploaded_by = auth.uid()
    )
  );

create policy storage_objects_manage_staff
  on public.storage_objects for all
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

-- Object versions: public can read versions backing published resources;
-- learners read their own submission versions; staff manage all versions.
create policy object_versions_select_public
  on public.object_versions for select
  to authenticated
  using (
    exists (
      select 1 from public.storage_objects o
      join public.lesson_resources lr on lr.id = o.resource_id
      join public.lessons l on l.id = lr.lesson_id
      join public.modules m on m.id = l.module_id
      join public.courses c on c.id = m.course_id
      join public.programmes p on p.id = c.programme_id
      where o.id = object_versions.object_id
        and c.status = 'published'
        and p.status = 'published'
    )
  );

create policy object_versions_select_own_submission
  on public.object_versions for select
  to authenticated
  using (
    exists (
      select 1 from public.submission_files sf
      join public.storage_objects o on o.id = sf.object_id
      where o.id = object_versions.object_id
        and sf.uploaded_by = auth.uid()
    )
  );

create policy object_versions_manage_staff
  on public.object_versions for all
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

-- Submission files: learners read/create their own; staff manage all.
create policy submission_files_select_own
  on public.submission_files for select
  to authenticated
  using (uploaded_by = auth.uid());

create policy submission_files_insert_own
  on public.submission_files for insert
  to authenticated
  with check (uploaded_by = auth.uid());

create policy submission_files_manage_staff
  on public.submission_files for all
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

-- Helper: object_is_entitled(object_id) — non-recursive, fixed search_path.
-- True when the object backs a published course resource or belongs to the
-- requesting user's own submission.
create or replace function public.object_is_entitled(object_id uuid)
returns boolean
language plpgsql
stable
search_path: public, pg_temp
as $function$
begin
  return exists (
    select 1 from public.storage_objects o
    join public.lesson_resources lr on lr.id = o.resource_id
    join public.lessons l on l.id = lr.lesson_id
    join public.modules m on m.id = l.module_id
    join public.courses c on c.id = m.course_id
    join public.programmes p on p.id = c.programme_id
    where o.id = object_is_entitled.object_id
      and c.status = 'published'
      and p.status = 'published'
  )
  or exists (
    select 1 from public.submission_files sf
    where sf.object_id = object_is_entitled.object_id
      and sf.uploaded_by = auth.uid()
  );
end;
$function$;
