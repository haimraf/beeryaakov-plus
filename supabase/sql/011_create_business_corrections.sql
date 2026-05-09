-- BY+ Step 1.18: business_corrections — inline "report a mistake" queue.
--
-- Replaces the mailto-style "report mistake" link with a structured form
-- on the business detail page. Visitors pick a mistake type from a small
-- enum, optionally add free-text and contact info, and the row lands in
-- this table for the admin to triage.
--
-- Privacy stance:
--   - No IP, no user agent, no auto-collected identifiers.
--   - Contact info is optional. The admin reads, classifies, and acts on
--     each report manually.
--   - Anon insert is allowed (so the public form works without auth) but
--     only when business_slug is non-empty and mistake_type is one of the
--     enum values. Read access is denied to anon — the admin uses the
--     service role key on the server side.

create extension if not exists "pgcrypto";

create table if not exists public.business_corrections (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  business_id uuid null references public.businesses(id) on delete set null,
  business_slug text not null,
  mistake_type text not null,
  details text null,
  contact_info text null,
  status text not null default 'open',
  admin_notes text null,
  resolved_at timestamptz null,
  constraint business_corrections_mistake_type_check
    check (
      mistake_type in (
        'phone',
        'whatsapp',
        'address',
        'hours',
        'closed_permanently',
        'wrong_category',
        'description',
        'other'
      )
    ),
  constraint business_corrections_status_check
    check (status in ('open', 'in_progress', 'resolved', 'rejected')),
  constraint business_corrections_business_slug_check
    check (length(btrim(business_slug)) > 0),
  constraint business_corrections_details_length_check
    check (details is null or length(details) <= 1000),
  constraint business_corrections_contact_length_check
    check (contact_info is null or length(contact_info) <= 200)
);

create index if not exists business_corrections_created_at_idx
  on public.business_corrections (created_at desc);

create index if not exists business_corrections_business_id_idx
  on public.business_corrections (business_id);

create index if not exists business_corrections_status_idx
  on public.business_corrections (status);

alter table public.business_corrections enable row level security;

drop policy if exists "Allow anon correction insert"
  on public.business_corrections;

create policy "Allow anon correction insert"
on public.business_corrections
for insert
to anon
with check (
  status = 'open'
  and length(btrim(business_slug)) > 0
  and mistake_type in (
    'phone',
    'whatsapp',
    'address',
    'hours',
    'closed_permanently',
    'wrong_category',
    'description',
    'other'
  )
);

comment on table public.business_corrections is
  'Visitor-submitted corrections to a published business. Anonymous-friendly: the admin reads via service role, anon can only insert open reports.';
