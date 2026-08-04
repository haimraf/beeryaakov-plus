-- BY+ Online Ordering v1
-- Keep the restaurant's official site separate from its ordering provider so
-- public cards can show an unambiguous online-order action.

alter table public.businesses
  add column if not exists ordering_url text null;

comment on column public.businesses.ordering_url is
  'Optional public online-order link, kept separate from the business official website and social links.';