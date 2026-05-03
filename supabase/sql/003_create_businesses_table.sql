-- Step 1.12: businesses table for the public catalog.
--
-- This table is separate from public.business_submissions. A row here
-- represents a curated business that has been reviewed by an admin and
-- intentionally created from an approved submission via the admin panel.
--
-- Key rules enforced by this schema:
--   1. Public visibility is gated by status='published' via the RLS policy
--      below. Anonymous SELECT is restricted to published rows only.
--   2. INSERT/UPDATE/DELETE are not allowed for anon/authenticated. Admin
--      flows use the service role key (which bypasses RLS) server-side.
--   3. Approving a business_submission does NOT create a business row.
--      Creating a business row does NOT publish it. Publishing requires an
--      explicit admin action.

create extension if not exists "pgcrypto";

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  source_submission_id uuid null references public.business_submissions(id) on delete set null,
  name text not null,
  slug text not null unique,
  category text not null,
  description text not null,
  city text not null default 'באר יעקב',
  address text null,
  neighborhood text null,
  public_phone text null,
  public_whatsapp text null,
  opening_hours_text text null,
  website_url text null,
  social_url text null,
  status text not null default 'draft',
  is_founder_business boolean not null default false,
  founder_position integer null,
  launch_benefit_text text null,
  verified_at timestamptz null,
  published_at timestamptz null,
  last_reviewed_at timestamptz null,
  admin_notes text null,
  constraint businesses_status_check
    check (status in ('draft', 'published', 'archived')),
  constraint businesses_founder_position_positive
    check (founder_position is null or founder_position > 0)
);

create or replace function public.set_businesses_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_businesses_updated_at
  on public.businesses;

create trigger set_businesses_updated_at
before update on public.businesses
for each row
execute function public.set_businesses_updated_at();

create index if not exists businesses_status_idx
  on public.businesses (status);

create index if not exists businesses_category_idx
  on public.businesses (category);

create index if not exists businesses_slug_idx
  on public.businesses (slug);

create index if not exists businesses_created_at_idx
  on public.businesses (created_at desc);

create index if not exists businesses_source_submission_id_idx
  on public.businesses (source_submission_id);

alter table public.businesses enable row level security;

drop policy if exists "Public can read published businesses"
  on public.businesses;

create policy "Public can read published businesses"
on public.businesses
for select
to anon
using (status = 'published');
