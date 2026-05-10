-- BY+ Category Normalization v1
--
-- Keep public.businesses.category aligned with the canonical public
-- categories used by category pages, filters, counts, and related businesses.
--
-- Scope: category text only. No slugs, names, statuses, contact fields,
-- addresses, service fields, hours, or benefits are changed.

update public.businesses
set category = 'יופי וטיפוח'
where category in ('קוסמטיקה וטיפוח', 'בריאות וטיפוח');

update public.businesses
set category = 'קפה ואוכל'
where category in ('אפייה וקינוחים', 'משקאות ופיצוחים', 'סופרים ומכולות', 'קיוסקים');

update public.businesses
set category = 'אירועים ופנאי'
where category in ('צילום ומגנטים', 'עיצוב ובלונים');

update public.businesses
set category = 'שירותים ומקצוענים'
where category in ('בניית אתרים', 'שילוח ועמילות מכס');
