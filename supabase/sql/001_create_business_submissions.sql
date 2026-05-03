create extension if not exists "pgcrypto";

create table if not exists public.business_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  submitter_type text not null,
  submitter_name text not null,
  contact_info text not null,
  request_details text not null,
  suggested_business_name text null,
  suggested_category text null,
  city text not null default 'באר יעקב',
  status text not null default 'pending',
  admin_notes text null,
  source text not null default 'homepage',
  consent_given boolean not null default false,
  constraint business_submissions_submitter_type_check
    check (submitter_type in ('resident', 'business')),
  constraint business_submissions_status_check
    check (status in ('pending', 'needs_info', 'approved', 'rejected'))
);

create or replace function public.set_business_submissions_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_business_submissions_updated_at
  on public.business_submissions;

create trigger set_business_submissions_updated_at
before update on public.business_submissions
for each row
execute function public.set_business_submissions_updated_at();

create index if not exists business_submissions_created_at_idx
  on public.business_submissions (created_at desc);

create index if not exists business_submissions_status_idx
  on public.business_submissions (status);

create index if not exists business_submissions_suggested_category_idx
  on public.business_submissions (suggested_category);

alter table public.business_submissions enable row level security;

drop policy if exists "Public can submit business submissions"
  on public.business_submissions;

create policy "Public can submit business submissions"
on public.business_submissions
for insert
to anon
with check (
  consent_given = true
  and status = 'pending'
  and source = 'homepage'
  and city = 'באר יעקב'
);
