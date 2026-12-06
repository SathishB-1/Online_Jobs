# RemoteBridge — Database & Storage Plan (Supabase)

## 1. Entity Overview

1. **`profiles`** — Extends `auth.users` with candidate details, resume metadata, and `'candidate' | 'admin'` role (protected via column-level `UPDATE` grants and RLS; admin promotion performed via trusted SQL Editor / `service_role`).
2. **`companies`** — The 10–20 listed companies, with `is_active` deactivation flag (preferring deactivation over deletion).
3. **`jobs`** — Remote job listings linked to `companies` (`ON DELETE RESTRICT`), with `is_active` flag, filterable arrays (`countries`, `skills`), and salary/experience validation.
4. **`saved_jobs`** — Candidate bookmarks (`candidate_id` + `job_id`).
5. **`applications`** — Express Interest submissions (`candidate_id` + `job_id`), 5-stage `status`, `closure_outcome` (`Selected` | `Not Selected`), candidate note, and immutable `resume_path_snapshot`.
6. **`application_status_history`** — Immutable audit log (`ON DELETE RESTRICT` on `application_id`) recording every `applications` status/outcome transition, actor (`changed_by`), and `created_at`.
7. **`admin_application_notes`** — Separate admin-only table (`ON DELETE RESTRICT` on `application_id`) for private internal notes.

---

## 2. Complete PostgreSQL Schema & Validation Constraints

```sql
create extension if not exists "pgcrypto";

-- Enums
create type public.application_status as enum (
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interviewing',
  'Closed'
);

create type public.closure_outcome_type as enum (
  'Selected',
  'Not Selected'
);

-- 1. PROFILES
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'candidate' check (role in ('candidate', 'admin')),
  full_name text,
  email text not null check (char_length(trim(email)) > 3),
  country text,
  experience_years integer check (experience_years >= 0 and experience_years <= 70),
  skills text[] not null default '{}',
  bio text,
  linkedin_url text check (linkedin_url is null or linkedin_url ~* '^https?://'),
  portfolio_url text check (portfolio_url is null or portfolio_url ~* '^https?://'),
  resume_path text,
  resume_filename text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. COMPANIES
create table public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  tagline text,
  description text,
  website_url text check (website_url is null or website_url ~* '^https?://'),
  headquarters text,
  logo_path text,
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. JOBS
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies(id) on delete restrict,
  title text not null check (char_length(trim(title)) > 0),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  category text not null check (char_length(trim(category)) > 0),
  experience_level text not null check (experience_level in ('Entry', 'Mid', 'Senior', 'Lead')),
  employment_type text not null default 'Full-time' check (employment_type in ('Full-time', 'Part-time', 'Contract')),
  countries text[] not null default '{Global}' check (cardinality(countries) >= 1),
  skills text[] not null default '{}',
  salary_min integer check (salary_min is null or salary_min >= 0),
  salary_max integer check (salary_max is null or salary_max >= 0),
  salary_currency text not null default 'USD' check (salary_currency ~ '^[A-Z]{3}$'),
  description text not null check (char_length(trim(description)) > 0),
  requirements text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint chk_jobs_salary_range check (
    salary_min is null or salary_max is null or salary_max >= salary_min
  )
);

-- 4. SAVED JOBS
create table public.saved_jobs (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles(id) on delete cascade,
  job_id uuid not null references public.jobs(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (candidate_id, job_id)
);

-- 5. APPLICATIONS (Express Interest)
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references public.profiles(id) on delete restrict,
  job_id uuid not null references public.jobs(id) on delete restrict,
  status public.application_status not null default 'Submitted',
  closure_outcome public.closure_outcome_type,
  candidate_note text,
  resume_path_snapshot text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (candidate_id, job_id),
  constraint chk_applications_closure_outcome check (
    (status = 'Closed' and closure_outcome is not null)
    or (status <> 'Closed' and closure_outcome is null)
  )
);

-- 6. APPLICATION STATUS HISTORY (Immutable Audit Log)
create table public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete restrict,
  old_status public.application_status,
  new_status public.application_status not null,
  closure_outcome public.closure_outcome_type,
  changed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  constraint chk_history_initial_or_transition check (
    (old_status is null and new_status = 'Submitted')
    or (old_status is not null and (old_status is distinct from new_status or new_status = 'Closed'))
  ),
  constraint chk_history_closure_outcome check (
    (new_status = 'Closed' and closure_outcome is not null)
    or (new_status <> 'Closed' and closure_outcome is null)
  )
);

-- 7. ADMIN APPLICATION NOTES (Private Admin-Only Table)
create table public.admin_application_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete restrict,
  admin_id uuid references public.profiles(id) on delete set null,
  note text not null check (char_length(trim(note)) > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

---

## 3. Indexes

```sql
create index idx_profiles_role on public.profiles(role);
create index idx_profiles_country on public.profiles(country);
create index idx_profiles_skills on public.profiles using gin(skills);

create index idx_companies_is_active on public.companies(is_active);
create index idx_companies_is_featured on public.companies(is_featured);

create index idx_jobs_company_id on public.jobs(company_id);
create index idx_jobs_is_active on public.jobs(is_active);
create index idx_jobs_category on public.jobs(category);
create index idx_jobs_experience_level on public.jobs(experience_level);
create index idx_jobs_created_at on public.jobs(created_at desc);
create index idx_jobs_countries on public.jobs using gin(countries);
create index idx_jobs_skills on public.jobs using gin(skills);

create index idx_saved_jobs_candidate on public.saved_jobs(candidate_id);
create index idx_saved_jobs_job on public.saved_jobs(job_id);

create index idx_applications_candidate on public.applications(candidate_id);
create index idx_applications_job on public.applications(job_id);
create index idx_applications_status on public.applications(status);
create index idx_applications_created_at on public.applications(created_at desc);

create index idx_app_status_history_app_id on public.application_status_history(application_id);
create index idx_app_status_history_created_at on public.application_status_history(created_at desc);

create index idx_admin_notes_app_id on public.admin_application_notes(application_id);
```

---

## 4. Hardened Functions & Triggers

```sql
-- 1. Admin check helper
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- 2. Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 3. Auto-create candidate profile on signup (ignores any role in metadata)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    'candidate'
  );
  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;

-- 4. Automatically log every application status/closure_outcome change
create or replace function public.log_application_status_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.application_status_history (
      application_id, old_status, new_status, closure_outcome, changed_by
    )
    values (
      new.id, null, new.status, new.closure_outcome, coalesce(auth.uid(), new.candidate_id)
    );
  elsif tg_op = 'UPDATE' and (
    new.status is distinct from old.status
    or new.closure_outcome is distinct from old.closure_outcome
  ) then
    insert into public.application_status_history (
      application_id, old_status, new_status, closure_outcome, changed_by
    )
    values (
      new.id, old.status, new.status, new.closure_outcome, auth.uid()
    );
  end if;
  return new;
end;
$$;

revoke all on function public.log_application_status_change() from public;

-- Triggers
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

create trigger trg_jobs_updated_at
  before update on public.jobs
  for each row execute function public.set_updated_at();

create trigger trg_applications_updated_at
  before update on public.applications
  for each row execute function public.set_updated_at();

create trigger trg_admin_notes_updated_at
  before update on public.admin_application_notes
  for each row execute function public.set_updated_at();

create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger trg_log_application_status_change
  after insert or update of status, closure_outcome on public.applications
  for each row execute function public.log_application_status_change();
```

---

## 5. Column-Level Grants & Row Level Security (RLS) Policies

> **Security Non-Negotiables:**
> - Never expose the Supabase `service_role` key in frontend code.
> - Never rely on frontend route guards as database security — all authorization is enforced by PostgreSQL RLS, column-level grants, and Storage RLS.
> - Resumes are accessed exclusively via short-lived signed URLs (`createSignedUrl`).

```sql
-- Enable RLS on all 7 tables
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.jobs enable row level security;
alter table public.saved_jobs enable row level security;
alter table public.applications enable row level security;
alter table public.application_status_history enable row level security;
alter table public.admin_application_notes enable row level security;

-- Least-privilege table & column-level grants
revoke all on all tables in schema public from anon, authenticated;

-- 1. profiles: candidates read/update own safe columns only; role is never updatable by authenticated clients
grant select on public.profiles to authenticated;
grant update (
  full_name, country, experience_years, skills, bio,
  linkedin_url, portfolio_url, resume_path, resume_filename
) on public.profiles to authenticated;

-- 2. companies: public & candidates read active; admins manage via RLS (deactivation preferred over delete)
grant select on public.companies to anon;
grant select, insert, update on public.companies to authenticated;

-- 3. jobs: public & candidates read active; admins manage via RLS (deactivation preferred over delete)
grant select on public.jobs to anon;
grant select, insert, update on public.jobs to authenticated;

-- 4. saved_jobs: candidates manage own bookmarks; admins can read for analytics
grant select, insert, delete on public.saved_jobs to authenticated;

-- 5. applications: candidates read/insert own; admins update status & closure_outcome only
grant select, insert on public.applications to authenticated;
grant update (status, closure_outcome) on public.applications to authenticated;

-- 6. application_status_history: read-only for candidates (own) and admins (all); trigger-only writes
grant select on public.application_status_history to authenticated;

-- 7. admin_application_notes: admin-only via RLS
grant select, insert, update, delete on public.admin_application_notes to authenticated;

-- PROFILES policies
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "profiles_select_admin"
  on public.profiles for select to authenticated
  using (public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id and role = 'candidate');

create policy "profiles_update_admin"
  on public.profiles for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- COMPANIES policies
create policy "companies_select_active"
  on public.companies for select to anon, authenticated
  using (is_active = true);

create policy "companies_select_admin"
  on public.companies for select to authenticated
  using (public.is_admin());

create policy "companies_insert_admin"
  on public.companies for insert to authenticated
  with check (public.is_admin());

create policy "companies_update_admin"
  on public.companies for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- JOBS policies
create policy "jobs_select_active"
  on public.jobs for select to anon, authenticated
  using (
    is_active = true
    and exists (
      select 1 from public.companies c
      where c.id = company_id and c.is_active = true
    )
  );

create policy "jobs_select_admin"
  on public.jobs for select to authenticated
  using (public.is_admin());

create policy "jobs_insert_admin"
  on public.jobs for insert to authenticated
  with check (public.is_admin());

create policy "jobs_update_admin"
  on public.jobs for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- SAVED JOBS policies
create policy "saved_jobs_select_own"
  on public.saved_jobs for select to authenticated
  using (candidate_id = auth.uid());

create policy "saved_jobs_select_admin"
  on public.saved_jobs for select to authenticated
  using (public.is_admin());

create policy "saved_jobs_insert_own"
  on public.saved_jobs for insert to authenticated
  with check (candidate_id = auth.uid());

create policy "saved_jobs_delete_own"
  on public.saved_jobs for delete to authenticated
  using (candidate_id = auth.uid());

-- APPLICATIONS policies
create policy "applications_select_own"
  on public.applications for select to authenticated
  using (candidate_id = auth.uid());

create policy "applications_select_admin"
  on public.applications for select to authenticated
  using (public.is_admin());

create policy "applications_insert_own"
  on public.applications for insert to authenticated
  with check (
    candidate_id = auth.uid()
    and status = 'Submitted'
    and closure_outcome is null
    and (
      resume_path_snapshot is null
      or exists (
        select 1
        from public.profiles p
        where p.id = auth.uid()
          and p.resume_path = resume_path_snapshot
      )
    )
    and exists (
      select 1
      from public.jobs j
      join public.companies c on c.id = j.company_id
      where j.id = job_id
        and j.is_active = true
        and c.is_active = true
    )
  );

create policy "applications_update_admin"
  on public.applications for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- APPLICATION STATUS HISTORY policies
create policy "status_history_select_own"
  on public.application_status_history for select to authenticated
  using (
    exists (
      select 1 from public.applications a
      where a.id = application_id and a.candidate_id = auth.uid()
    )
  );

create policy "status_history_select_admin"
  on public.application_status_history for select to authenticated
  using (public.is_admin());

-- ADMIN APPLICATION NOTES policies (Admin-only)
create policy "admin_notes_select_admin"
  on public.admin_application_notes for select to authenticated
  using (public.is_admin());

create policy "admin_notes_insert_admin"
  on public.admin_application_notes for insert to authenticated
  with check (public.is_admin());

create policy "admin_notes_update_admin"
  on public.admin_application_notes for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy "admin_notes_delete_admin"
  on public.admin_application_notes for delete to authenticated
  using (public.is_admin());
```

---

## 6. Hardened Supabase Storage Buckets & Policies

```sql
-- Buckets
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'company-logos',
    'company-logos',
    true,
    2097152, -- 2 MB
    array['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml']
  ),
  (
    'resumes',
    'resumes',
    false,
    5242880, -- 5 MB
    array['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
  )
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- COMPANY LOGOS storage policies
create policy "company_logos_public_read"
  on storage.objects for select to public
  using (bucket_id = 'company-logos');

create policy "company_logos_admin_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'company-logos'
    and public.is_admin()
    and lower(storage.extension(name)) in ('png', 'jpg', 'jpeg', 'webp', 'svg')
  );

create policy "company_logos_admin_update"
  on storage.objects for update to authenticated
  using (bucket_id = 'company-logos' and public.is_admin())
  with check (
    bucket_id = 'company-logos'
    and public.is_admin()
    and lower(storage.extension(name)) in ('png', 'jpg', 'jpeg', 'webp', 'svg')
  );

create policy "company_logos_admin_delete"
  on storage.objects for delete to authenticated
  using (bucket_id = 'company-logos' and public.is_admin());

-- RESUMES storage policies
-- Path convention: {candidate_uuid}/{timestamp}_{uuid}.{pdf|docx}
-- No UPDATE policy: prevents overwriting historical resume snapshots
create policy "resumes_candidate_insert"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and lower(storage.extension(name)) in ('pdf', 'docx')
  );

create policy "resumes_candidate_select_own"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "resumes_admin_select_all"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'resumes'
    and public.is_admin()
  );

-- Allow candidate to delete only unreferenced resumes (protects profiles.resume_path & applications.resume_path_snapshot)
create policy "resumes_candidate_delete_unreferenced"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'resumes'
    and (storage.foldername(name))[1] = auth.uid()::text
    and not exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.resume_path = name
    )
    and not exists (
      select 1
      from public.applications a
      where a.candidate_id = auth.uid()
        and a.resume_path_snapshot = name
    )
  );
```
