-- BY+ Launch Intelligence v1
-- Run manually in Supabase SQL Editor.
-- Lightweight first-party product analytics. No personal tracking.

create extension if not exists "pgcrypto";

create table if not exists public.launch_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  event_name text not null,
  business_id uuid null references public.businesses(id) on delete set null,
  business_slug text null,
  category text null,
  source text not null default 'public_site',
  ref text null,
  metadata jsonb not null default '{"event_version":"v1"}'::jsonb
);

alter table public.launch_events enable row level security;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'launch_events_event_name_check'
  ) then
    alter table public.launch_events
      add constraint launch_events_event_name_check
      check (
        event_name in (
          'business_card_view',
          'business_detail_view',
          'whatsapp_click',
          'phone_click',
          'waze_click',
          'google_maps_click',
          'website_click',
          'social_click',
          'share_business_click',
          'update_business_click',
          'report_mistake_click',
          'send_to_business_owner_click'
        )
      );
  end if;
end $$;

create index if not exists launch_events_created_at_idx
  on public.launch_events (created_at desc);

create index if not exists launch_events_event_name_idx
  on public.launch_events (event_name);

create index if not exists launch_events_business_id_idx
  on public.launch_events (business_id);

create index if not exists launch_events_business_slug_idx
  on public.launch_events (business_slug);

drop policy if exists "Allow anon launch event insert" on public.launch_events;
create policy "Allow anon launch event insert"
on public.launch_events
for insert
to anon
with check (
  source = 'public_site'
  and metadata @> '{"event_version":"v1"}'::jsonb
);

comment on table public.launch_events is
  'Anonymous first-party product events for BY+ launch learning. Does not store IP, user agent, names, phone numbers, or personal identifiers.';
