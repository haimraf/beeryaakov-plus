-- BY+ Search Intelligence v1
-- Run manually in Supabase SQL Editor.
-- Anonymous first-party search tracking. No personal details, IP, or user agent.

create extension if not exists "pgcrypto";

create table if not exists public.search_events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  query text null,
  normalized_query text null,
  selected_category text null,
  result_count integer not null default 0,
  has_results boolean not null default false,
  source text not null default 'public_site',
  ref text null,
  metadata jsonb not null default '{"event_version":"v1"}'::jsonb,
  constraint search_events_has_search_input_check
    check (
      nullif(btrim(coalesce(query, '')), '') is not null
      or nullif(btrim(coalesce(selected_category, '')), '') is not null
    ),
  constraint search_events_result_count_check
    check (result_count >= 0)
);

alter table public.search_events enable row level security;

create index if not exists search_events_created_at_idx
  on public.search_events (created_at desc);

create index if not exists search_events_normalized_query_idx
  on public.search_events (normalized_query);

create index if not exists search_events_selected_category_idx
  on public.search_events (selected_category);

create index if not exists search_events_has_results_idx
  on public.search_events (has_results);

drop policy if exists "Allow anon search event insert" on public.search_events;
create policy "Allow anon search event insert"
on public.search_events
for insert
to anon
with check (
  source = 'public_site'
  and metadata @> '{"event_version":"v1"}'::jsonb
  and result_count >= 0
  and (
    nullif(btrim(coalesce(query, '')), '') is not null
    or nullif(btrim(coalesce(selected_category, '')), '') is not null
  )
);

comment on table public.search_events is
  'Anonymous first-party BY+ search events for demand intelligence. Does not store IP, user agent, names, phone numbers, or personal identifiers.';
