-- BY+ Service Area Intake v1
-- Adds optional submitter-provided service-area fields to business_submissions.
-- Public display remains admin-controlled through public.businesses.

alter table public.business_submissions
  add column if not exists service_area_type text null,
  add column if not exists service_mode text null,
  add column if not exists service_area_note text null;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'business_submissions_service_area_type_check'
      and conrelid = 'public.business_submissions'::regclass
  ) then
    alter table public.business_submissions
      add constraint business_submissions_service_area_type_check
      check (
        service_area_type is null
        or service_area_type in ('local', 'serves_beer_yaakov', 'unknown')
      );
  end if;

  if not exists (
    select 1
    from pg_constraint
    where conname = 'business_submissions_service_mode_check'
      and conrelid = 'public.business_submissions'::regclass
  ) then
    alter table public.business_submissions
      add constraint business_submissions_service_mode_check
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
