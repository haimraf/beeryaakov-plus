-- BY+ Step 1.17: normalize free-text neighborhood values to the canonical
-- list defined in lib/neighborhoods.ts.
--
-- Until this runs, businesses and submissions had a free-text neighborhood
-- field, so values like "צמרות", "הרצל", "ותיקה", "עסק דיגיטלי" all sat
-- side by side. The form is now a <select> with a fixed list, so this
-- migration aligns existing rows to the same set of values.
--
-- Mapping rules:
--   - exact-match canonical names: keep as-is.
--   - clear free-text variants → canonical name.
--   - "עסק דיגיטלי" / non-neighborhood values → null. The admin "בלי שכונה"
--     panel will surface them for manual triage. Setting to null is safe
--     because service_area_type already exists for digital/citywide cases.
--
-- Idempotent: re-running this migration on already-canonical values is a
-- no-op.

-- Update the businesses table.
update public.businesses
set neighborhood = case
  when neighborhood is null then null
  when btrim(neighborhood) = '' then null
  -- already canonical (subset, the common ones)
  when btrim(neighborhood) = 'מרכז העיר / המושבה הישנה' then 'מרכז העיר / המושבה הישנה'
  when btrim(neighborhood) = 'פארק המושבה' then 'פארק המושבה'
  when btrim(neighborhood) = 'באר יעקב הירוקה' then 'באר יעקב הירוקה'
  when btrim(neighborhood) = 'רובע אקליפטוס' then 'רובע אקליפטוס'
  when btrim(neighborhood) = 'רובע שקמים' then 'רובע שקמים'
  when btrim(neighborhood) = 'שכונת תלמים' then 'שכונת תלמים'
  when btrim(neighborhood) = 'שכונת תלמי מנשה' then 'שכונת תלמי מנשה'
  when btrim(neighborhood) = 'גני מנחם' then 'גני מנחם'
  when btrim(neighborhood) = 'נווה דורון' then 'נווה דורון'
  when btrim(neighborhood) = 'נווה ספיר' then 'נווה ספיר'
  when btrim(neighborhood) = 'גבעת חוטר' then 'גבעת חוטר'
  when btrim(neighborhood) = 'שכונת צמרות / צמרות המושבה' then 'שכונת צמרות / צמרות המושבה'
  when btrim(neighborhood) = 'שכונת הרצל' then 'שכונת הרצל'
  when btrim(neighborhood) = 'שכונת חתני פרס ישראל' then 'שכונת חתני פרס ישראל'
  when btrim(neighborhood) = 'שכונת רמב"ם' then 'שכונת רמב"ם'
  when btrim(neighborhood) = 'צריפין' then 'צריפין'
  when btrim(neighborhood) = 'סרפנד אל עמר' then 'סרפנד אל עמר'
  when btrim(neighborhood) = 'שיכון אגש"ח' then 'שיכון אגש"ח'
  when btrim(neighborhood) = 'שיכון טוניס' then 'שיכון טוניס'
  when btrim(neighborhood) = 'שיכון נווה עובד' then 'שיכון נווה עובד'
  when btrim(neighborhood) = 'שיכון עובדי מלב"ן' then 'שיכון עובדי מלב"ן'
  when btrim(neighborhood) = 'פארק תל"מ / אזור תעשייה' then 'פארק תל"מ / אזור תעשייה'
  when btrim(neighborhood) = 'אחר / לא בטוח' then 'אחר / לא בטוח'
  -- legacy free-text mappings
  when btrim(neighborhood) = 'הרצל' then 'שכונת הרצל'
  when btrim(neighborhood) = 'צמרות' then 'שכונת צמרות / צמרות המושבה'
  when btrim(neighborhood) in ('ותיקה', 'וותיקה', 'הוותיקה', 'הותיקה') then 'מרכז העיר / המושבה הישנה'
  when btrim(neighborhood) = 'המושבה' then 'מרכז העיר / המושבה הישנה'
  when btrim(neighborhood) = 'נוה דורון' then 'נווה דורון'
  when btrim(neighborhood) = 'נוה ספיר' then 'נווה ספיר'
  when btrim(neighborhood) = 'תלמי מנשה' then 'שכונת תלמי מנשה'
  when btrim(neighborhood) = 'תלמים' then 'שכונת תלמים'
  when btrim(neighborhood) ilike 'אזור תעשי%' then 'פארק תל"מ / אזור תעשייה'
  when btrim(neighborhood) ilike 'פארק תל%' then 'פארק תל"מ / אזור תעשייה'
  -- not a neighborhood — drop to null so admin can re-classify via
  -- service_area_type (e.g. digital_only) instead.
  when btrim(neighborhood) = 'עסק דיגיטלי' then null
  -- everything else: leave null and let the admin pick from the list.
  else null
end;

-- Update business_submissions for symmetry. Submissions are mostly
-- historical at this point but we want the admin's recent-submissions
-- panel and CSV export to read from the same canonical set.
update public.business_submissions
set neighborhood = case
  when neighborhood is null then null
  when btrim(neighborhood) = '' then null
  when btrim(neighborhood) = 'מרכז העיר / המושבה הישנה' then 'מרכז העיר / המושבה הישנה'
  when btrim(neighborhood) = 'פארק המושבה' then 'פארק המושבה'
  when btrim(neighborhood) = 'באר יעקב הירוקה' then 'באר יעקב הירוקה'
  when btrim(neighborhood) = 'רובע אקליפטוס' then 'רובע אקליפטוס'
  when btrim(neighborhood) = 'רובע שקמים' then 'רובע שקמים'
  when btrim(neighborhood) = 'שכונת תלמים' then 'שכונת תלמים'
  when btrim(neighborhood) = 'שכונת תלמי מנשה' then 'שכונת תלמי מנשה'
  when btrim(neighborhood) = 'גני מנחם' then 'גני מנחם'
  when btrim(neighborhood) = 'נווה דורון' then 'נווה דורון'
  when btrim(neighborhood) = 'נווה ספיר' then 'נווה ספיר'
  when btrim(neighborhood) = 'גבעת חוטר' then 'גבעת חוטר'
  when btrim(neighborhood) = 'שכונת צמרות / צמרות המושבה' then 'שכונת צמרות / צמרות המושבה'
  when btrim(neighborhood) = 'שכונת הרצל' then 'שכונת הרצל'
  when btrim(neighborhood) = 'שכונת חתני פרס ישראל' then 'שכונת חתני פרס ישראל'
  when btrim(neighborhood) = 'שכונת רמב"ם' then 'שכונת רמב"ם'
  when btrim(neighborhood) = 'צריפין' then 'צריפין'
  when btrim(neighborhood) = 'סרפנד אל עמר' then 'סרפנד אל עמר'
  when btrim(neighborhood) = 'שיכון אגש"ח' then 'שיכון אגש"ח'
  when btrim(neighborhood) = 'שיכון טוניס' then 'שיכון טוניס'
  when btrim(neighborhood) = 'שיכון נווה עובד' then 'שיכון נווה עובד'
  when btrim(neighborhood) = 'שיכון עובדי מלב"ן' then 'שיכון עובדי מלב"ן'
  when btrim(neighborhood) = 'פארק תל"מ / אזור תעשייה' then 'פארק תל"מ / אזור תעשייה'
  when btrim(neighborhood) = 'אחר / לא בטוח' then 'אחר / לא בטוח'
  when btrim(neighborhood) = 'הרצל' then 'שכונת הרצל'
  when btrim(neighborhood) = 'צמרות' then 'שכונת צמרות / צמרות המושבה'
  when btrim(neighborhood) in ('ותיקה', 'וותיקה', 'הוותיקה', 'הותיקה') then 'מרכז העיר / המושבה הישנה'
  when btrim(neighborhood) = 'המושבה' then 'מרכז העיר / המושבה הישנה'
  when btrim(neighborhood) = 'נוה דורון' then 'נווה דורון'
  when btrim(neighborhood) = 'נוה ספיר' then 'נווה ספיר'
  when btrim(neighborhood) = 'תלמי מנשה' then 'שכונת תלמי מנשה'
  when btrim(neighborhood) = 'תלמים' then 'שכונת תלמים'
  when btrim(neighborhood) ilike 'אזור תעשי%' then 'פארק תל"מ / אזור תעשייה'
  when btrim(neighborhood) ilike 'פארק תל%' then 'פארק תל"מ / אזור תעשייה'
  when btrim(neighborhood) = 'עסק דיגיטלי' then null
  else null
end;
