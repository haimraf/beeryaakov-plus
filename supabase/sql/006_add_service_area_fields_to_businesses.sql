-- BY+ Service Area Badge v1
-- Adds explicit admin-controlled service-area fields to public.businesses.
-- Do not infer these values from address/city automatically.

alter table public.businesses
  add column if not exists service_area_type text not null default 'local',
  add column if not exists service_mode text null,
  add column if not exists service_area_note text null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'businesses_service_area_type_check'
      and conrelid = 'public.businesses'::regclass
  ) then
    alter table public.businesses
      add constraint businesses_service_area_type_check
      check (service_area_type in ('local', 'serves_beer_yaakov', 'unknown'));
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'businesses_service_mode_check'
      and conrelid = 'public.businesses'::regclass
  ) then
    alter table public.businesses
      add constraint businesses_service_mode_check
      check (
        service_mode is null
        or service_mode in (
          'by_appointment',
          'delivery',
          'home_visit',
          'online',
          'pickup',
          'nearby_location',
          'other'
        )
      );
  end if;
end $$;

-- Optional manual examples after reviewing real businesses:
--
-- update public.businesses
-- set service_area_type = 'serves_beer_yaakov',
--     service_mode = 'by_appointment',
--     service_area_note = 'מקבלת נשים ונערות מבאר יעקב בתיאום מראש'
-- where slug = 'lea-hanimov-cosmetics';
--
-- Local businesses can keep the default:
-- service_area_type = 'local'
