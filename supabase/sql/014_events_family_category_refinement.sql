-- BY+ events/family category refinement.
-- Optional/manual migration: safe category text normalization only.
-- Scope intentionally limited to clear category aliases and alma-jump.

-- 1) Normalize clear event aliases to the canonical public category.
update public.businesses
set category = 'אירועים ופנאי'
where category in (
  'אירועים והפעלות',
  'מתנפחים',
  'מתקנים מתנפחים',
  'דוכני מזון',
  'דוכני אוכל',
  'ימי הולדת',
  'הפעלות',
  'הפעלה לילדים',
  'אירועים לילדים',
  'הפעלות לימי הולדת',
  'הפעלת יום הולדת',
  'יום הולדת לילדים'
);

-- 2) Explicit alma-jump correction when it still uses family category.
update public.businesses
set category = 'אירועים ופנאי'
where slug = 'alma-jump'
  and category = 'משפחה וילדים';
