-- BY+ Structured Availability v1
-- Run manually in Supabase SQL Editor.
-- Adds reliable availability fields without removing opening_hours_text.

alter table public.businesses
  add column if not exists availability_mode text not null default 'unknown',
  add column if not exists opening_hours_structured jsonb null,
  add column if not exists availability_note text null,
  add column if not exists timezone text not null default 'Asia/Jerusalem';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'businesses_availability_mode_check'
  ) then
    alter table public.businesses
      add constraint businesses_availability_mode_check
      check (
        availability_mode in (
          'unknown',
          'regular_hours',
          'by_appointment',
          'flexible',
          'temporarily_closed'
        )
      );
  end if;
end $$;

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'businesses_opening_hours_structured_object_check'
  ) then
    alter table public.businesses
      add constraint businesses_opening_hours_structured_object_check
      check (
        opening_hours_structured is null
        or jsonb_typeof(opening_hours_structured) = 'object'
      );
  end if;
end $$;

comment on column public.businesses.availability_mode is
  'Structured availability mode: unknown, regular_hours, by_appointment, flexible, temporarily_closed.';

comment on column public.businesses.opening_hours_structured is
  'JSON object keyed by weekday: sun/mon/tue/wed/thu/fri/sat. Each value is an array of intervals, for example [["09:00","18:00"]]. Empty array means closed.';

comment on column public.businesses.availability_note is
  'Optional public/admin note about availability. Does not drive open/closed calculation.';

comment on column public.businesses.timezone is
  'IANA timezone used for structured availability calculations. Default: Asia/Jerusalem.';
