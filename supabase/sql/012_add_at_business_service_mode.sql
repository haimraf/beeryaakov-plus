-- BY+ Step 1.19: add at_business service mode.
--
-- Adds support for physical businesses where the resident/customer
-- comes to the business location, e.g. barbershop, garage, store,
-- clinic, studio, showroom.
--
-- Safe/idempotent:
-- - Drops known or matching CHECK constraints if they exist.
-- - Re-adds constraints with the new at_business value.
-- - Covers both business_submissions and businesses if both tables exist.

do $$
declare
  constraint_record record;
begin
  -- Drop any existing CHECK constraint on public.businesses that validates service_mode.
  if to_regclass('public.businesses') is not null then
    for constraint_record in
      select con.conname
      from pg_constraint con
      join pg_class rel on rel.oid = con.conrelid
      join pg_namespace nsp on nsp.oid = rel.relnamespace
      where nsp.nspname = 'public'
        and rel.relname = 'businesses'
        and con.contype = 'c'
        and pg_get_constraintdef(con.oid) ilike '%service_mode%'
    loop
      execute format(
        'alter table public.businesses drop constraint if exists %I',
        constraint_record.conname
      );
    end loop;

    alter table public.businesses
      add constraint businesses_service_mode_check
      check (
        service_mode is null
        or service_mode in (
          'at_business',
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

  -- Drop any existing CHECK constraint on public.business_submissions that validates service_mode.
  if to_regclass('public.business_submissions') is not null then
    for constraint_record in
      select con.conname
      from pg_constraint con
      join pg_class rel on rel.oid = con.conrelid
      join pg_namespace nsp on nsp.oid = rel.relnamespace
      where nsp.nspname = 'public'
        and rel.relname = 'business_submissions'
        and con.contype = 'c'
        and pg_get_constraintdef(con.oid) ilike '%service_mode%'
    loop
      execute format(
        'alter table public.business_submissions drop constraint if exists %I',
        constraint_record.conname
      );
    end loop;

    alter table public.business_submissions
      add constraint business_submissions_service_mode_check
      check (
        service_mode is null
        or service_mode in (
          'at_business',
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