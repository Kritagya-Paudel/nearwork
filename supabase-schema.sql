-- ============================================================
-- Nearwork — Supabase schema
-- Run this entire file in the Supabase SQL Editor
-- ============================================================

-- 1. Users
create table public.users (
  id uuid references auth.users(id) primary key,
  name text not null,
  phone text,
  email text,
  role text check (role in ('worker','employer')) default 'worker',
  skills text[],
  avatar_url text,
  created_at timestamptz default now()
);

-- 2. Jobs
create table public.jobs (
  id uuid default gen_random_uuid() primary key,
  employer_id uuid references public.users(id) on delete cascade,
  title text not null,
  description text,
  category text check (category in ('gig','part-time','full-time','volunteer','seasonal')),
  pay integer,
  duration text,
  workers_needed integer default 1,
  location_lat double precision not null,
  location_lng double precision not null,
  location_name text,
  status text check (status in ('draft','active','filled','expired')) default 'draft',
  created_at timestamptz default now(),
  expires_at timestamptz default now() + interval '30 days'
);

-- 3. Applications
create table public.applications (
  id uuid default gen_random_uuid() primary key,
  job_id uuid references public.jobs(id) on delete cascade,
  worker_id uuid references public.users(id) on delete cascade,
  name text not null,
  phone text not null,
  message text,
  status text check (status in ('pending','hired','rejected')) default 'pending',
  created_at timestamptz default now()
);

-- 4. Payments
create table public.payments (
  id uuid default gen_random_uuid() primary key,
  employer_id uuid references public.users(id),
  job_id uuid references public.jobs(id),
  amount integer not null,
  khalti_pidx text,
  khalti_token text,
  status text check (status in ('pending','completed','failed')) default 'pending',
  created_at timestamptz default now()
);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.users enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.payments enable row level security;

-- Users: anyone can read profiles, only owner can update
create policy "Public profiles"
  on public.users for select using (true);
create policy "Own profile insert"
  on public.users for insert with check (auth.uid() = id);
create policy "Own profile update"
  on public.users for update using (auth.uid() = id);

-- Jobs: anyone can read active jobs; employers manage their own
create policy "Public active jobs"
  on public.jobs for select using (status = 'active');
create policy "Employer own jobs select"
  on public.jobs for select using (auth.uid() = employer_id);
create policy "Employer insert jobs"
  on public.jobs for insert with check (auth.uid() = employer_id);
create policy "Employer update jobs"
  on public.jobs for update using (auth.uid() = employer_id);

-- Applications: workers see their own; employers see apps for their jobs
create policy "Worker own applications"
  on public.applications for select using (auth.uid() = worker_id);
create policy "Worker insert application"
  on public.applications for insert with check (auth.uid() = worker_id);
create policy "Employer see applications"
  on public.applications for select
  using (auth.uid() = (select employer_id from public.jobs where id = job_id));
create policy "Employer update application status"
  on public.applications for update
  using (auth.uid() = (select employer_id from public.jobs where id = job_id));

-- Payments: employers manage their own
create policy "Employer own payments"
  on public.payments for all using (auth.uid() = employer_id);

-- ============================================================
-- Auto-expire jobs after 30 days (requires pg_cron extension)
-- Enable pg_cron in Supabase Dashboard > Extensions first, then run:
-- ============================================================
-- select cron.schedule(
--   'expire-jobs',
--   '0 * * * *',  -- every hour
--   $$update public.jobs set status = 'expired' where status = 'active' and expires_at < now()$$
-- );
