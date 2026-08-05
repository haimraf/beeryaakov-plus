-- BY+ Duplicate Business Merge v1
--
-- Keeps the source draft as a durable audit record while a reviewed admin
-- merge updates one canonical target business. Run through the normal
-- Supabase migration process; do not run the The Greens block by hand before
-- reviewing the uniquely selected target row.

alter table public.businesses
  add column if not exists merge_target_business_id uuid null
    references public.businesses(id) on delete restrict,
  add column if not exists duplicate_merged_at timestamptz null,
  add column if not exists duplicate_merge_note text null;

alter table public.businesses
  drop constraint if exists businesses_status_check;

alter table public.businesses
  add constraint businesses_status_check
  check (status in ('draft', 'published', 'archived', 'duplicate_merged'));

create index if not exists businesses_merge_target_business_id_idx
  on public.businesses (merge_target_business_id)
  where merge_target_business_id is not null;

create index if not exists businesses_duplicate_merged_at_idx
  on public.businesses (duplicate_merged_at desc)
  where duplicate_merged_at is not null;

create table if not exists public.business_duplicate_merge_audits (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source_business_id uuid not null references public.businesses(id) on delete restrict,
  target_business_id uuid not null references public.businesses(id) on delete restrict,
  changed_fields jsonb not null default '{}'::jsonb,
  field_decisions jsonb not null default '{}'::jsonb,
  admin_note text null,
  constraint business_duplicate_merge_audits_source_target_different
    check (source_business_id <> target_business_id),
  constraint business_duplicate_merge_audits_changed_fields_object
    check (jsonb_typeof(changed_fields) = 'object'),
  constraint business_duplicate_merge_audits_field_decisions_object
    check (jsonb_typeof(field_decisions) = 'object')
);

create index if not exists business_duplicate_merge_audits_source_idx
  on public.business_duplicate_merge_audits (source_business_id, created_at desc);

create index if not exists business_duplicate_merge_audits_target_idx
  on public.business_duplicate_merge_audits (target_business_id, created_at desc);

alter table public.business_duplicate_merge_audits enable row level security;

create or replace function public.merge_duplicate_business_draft(
  p_source_business_id uuid,
  p_target_business_id uuid,
  p_field_updates jsonb,
  p_field_decisions jsonb default '{}'::jsonb,
  p_admin_note text default null
)
returns void
language plpgsql
as $$
declare
  source_row public.businesses%rowtype;
  target_row public.businesses%rowtype;
  safe_updates jsonb;
begin
  if p_source_business_id is null
    or p_target_business_id is null
    or p_source_business_id = p_target_business_id then
    raise exception 'A duplicate merge needs distinct source and target businesses'
      using errcode = '22023';
  end if;

  select * into source_row
  from public.businesses
  where id = p_source_business_id
  for update;
  if not found then
    raise exception 'Duplicate source business was not found' using errcode = 'P0002';
  end if;

  select * into target_row
  from public.businesses
  where id = p_target_business_id
  for update;
  if not found then
    raise exception 'Merge target business was not found' using errcode = 'P0002';
  end if;

  if source_row.status <> 'draft' then
    raise exception 'Only a current draft can be merged as a duplicate'
      using errcode = 'P0001';
  end if;
  if target_row.status = 'duplicate_merged' then
    raise exception 'A merged duplicate cannot be used as a target'
      using errcode = 'P0001';
  end if;

  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
  into safe_updates
  from jsonb_each(coalesce(p_field_updates, '{}'::jsonb))
  where key = any (array[
    'description', 'address', 'neighborhood', 'service_area_type',
    'service_mode', 'service_area_note', 'public_phone', 'public_whatsapp',
    'opening_hours_text', 'availability_mode', 'opening_hours_structured',
    'availability_note', 'website_url', 'ordering_url', 'social_url'
  ]);

  if safe_updates = '{}'::jsonb then
    raise exception 'Select at least one source field to copy'
      using errcode = '22023';
  end if;

  update public.businesses as target
  set
    description = case when safe_updates ? 'description' then safe_updates ->> 'description' else target.description end,
    address = case when safe_updates ? 'address' then safe_updates ->> 'address' else target.address end,
    neighborhood = case when safe_updates ? 'neighborhood' then safe_updates ->> 'neighborhood' else target.neighborhood end,
    service_area_type = case when safe_updates ? 'service_area_type' then safe_updates ->> 'service_area_type' else target.service_area_type end,
    service_mode = case when safe_updates ? 'service_mode' then safe_updates ->> 'service_mode' else target.service_mode end,
    service_area_note = case when safe_updates ? 'service_area_note' then safe_updates ->> 'service_area_note' else target.service_area_note end,
    public_phone = case when safe_updates ? 'public_phone' then safe_updates ->> 'public_phone' else target.public_phone end,
    public_whatsapp = case when safe_updates ? 'public_whatsapp' then safe_updates ->> 'public_whatsapp' else target.public_whatsapp end,
    opening_hours_text = case when safe_updates ? 'opening_hours_text' then safe_updates ->> 'opening_hours_text' else target.opening_hours_text end,
    availability_mode = case when safe_updates ? 'availability_mode' then safe_updates ->> 'availability_mode' else target.availability_mode end,
    opening_hours_structured = case when safe_updates ? 'opening_hours_structured' then safe_updates -> 'opening_hours_structured' else target.opening_hours_structured end,
    availability_note = case when safe_updates ? 'availability_note' then safe_updates ->> 'availability_note' else target.availability_note end,
    website_url = case when safe_updates ? 'website_url' then safe_updates ->> 'website_url' else target.website_url end,
    ordering_url = case when safe_updates ? 'ordering_url' then safe_updates ->> 'ordering_url' else target.ordering_url end,
    social_url = case when safe_updates ? 'social_url' then safe_updates ->> 'social_url' else target.social_url end,
    last_reviewed_at = now()
  where target.id = p_target_business_id
  returning * into target_row;

  update public.businesses
  set
    status = 'duplicate_merged',
    merge_target_business_id = p_target_business_id,
    duplicate_merged_at = now(),
    duplicate_merge_note = nullif(btrim(p_admin_note), ''),
    last_reviewed_at = now()
  where id = p_source_business_id;

  insert into public.business_duplicate_merge_audits (
    source_business_id,
    target_business_id,
    changed_fields,
    field_decisions,
    admin_note
  )
  values (
    p_source_business_id,
    p_target_business_id,
    safe_updates,
    coalesce(p_field_decisions, '{}'::jsonb),
    nullif(btrim(p_admin_note), '')
  );
end;
$$;

revoke all on function public.merge_duplicate_business_draft(uuid, uuid, jsonb, jsonb, text) from public;
grant execute on function public.merge_duplicate_business_draft(uuid, uuid, jsonb, jsonb, text) to service_role;

-- One-off The Greens data merge.
-- The public primary card is the explicitly reviewed legacy slug below. The
-- source is a private draft, so this runs only when both exact rows exist and
-- leaves the primary slug untouched. It is safe to re-run after success.
do $$
declare
  source_id uuid;
  target_id uuid;
  source_status text;
  target_status text;
begin
  select id, status into source_id, source_status
  from public.businesses
  where slug = 'the-greens-hgrinim-hnot'
  limit 1;

  select id, status into target_id, target_status
  from public.businesses
  where slug = 'the-greens-bikes-beer'
  limit 1;

  if source_id is null then
    raise notice 'The Greens source draft was not found; merge skipped.';
    return;
  end if;
  if target_id is null then
    raise notice 'The Greens primary card was not found; merge skipped.';
    return;
  end if;
  if source_status = 'duplicate_merged' then
    raise notice 'The Greens source draft is already merged; merge skipped.';
    return;
  end if;
  if source_status <> 'draft' or target_status = 'duplicate_merged' then
    raise exception 'The Greens rows are not in mergeable states (source %, target %)', source_status, target_status;
  end if;

  perform public.merge_duplicate_business_draft(
    source_id,
    target_id,
    jsonb_build_object(
      'description', 'מכירת אופניים ואביזרי רכיבה, תיקון אופניים וחנות מקצועית עם מעל 17 שנות ניסיון.',
      'neighborhood', 'פארק תל"ם / אזור תעשייה',
      'service_area_type', 'local',
      'service_mode', 'at_business',
      'service_area_note', 'הגעה לעסק + משלוחים לבאר יעקב',
      'public_phone', '0547888358',
      'public_whatsapp', '0547888358',
      'website_url', 'https://thegreensbikes.com/',
      'availability_mode', 'regular_hours',
      'opening_hours_structured', jsonb_build_object(
        'sun', jsonb_build_array(jsonb_build_array('09:30', '18:30')),
        'mon', jsonb_build_array(jsonb_build_array('09:30', '18:30')),
        'tue', jsonb_build_array(jsonb_build_array('09:30', '14:00')),
        'wed', jsonb_build_array(jsonb_build_array('09:30', '18:30')),
        'thu', jsonb_build_array(jsonb_build_array('09:30', '18:30')),
        'fri', jsonb_build_array(jsonb_build_array('09:30', '14:00')),
        'sat', jsonb_build_array()
      ),
      'opening_hours_text', 'א׳, ב׳, ד׳, ה׳ 09:30–18:30 · ג׳, ו׳ 09:30–14:00 · שבת: סגור'
    ),
    jsonb_build_object(
      'copied', jsonb_build_array(
        'description', 'neighborhood', 'service_area_type', 'service_mode',
        'service_area_note', 'public_phone', 'public_whatsapp', 'website_url',
        'availability_mode', 'opening_hours_structured', 'opening_hours_text'
      ),
      'preserved', jsonb_build_array('slug', 'address', 'social_url'),
      'source_slug', 'the-greens-hgrinim-hnot',
      'target_slug', 'the-greens-bikes-beer'
    ),
    'Duplicate of the existing The Greens card. Canonical details merged on 2026-08-05; preserve the target slug and do not publish the source draft.'
  );
end;
$$;
