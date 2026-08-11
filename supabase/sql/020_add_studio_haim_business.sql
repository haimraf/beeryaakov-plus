-- Add Studio Haim to the public catalog.
--
-- Studio Haim is the digital studio of Haim Rafael, based in Be'er Ya'akov.
-- It is also the studio behind BY+, so the row carries an admin note that
-- states the relationship for future reviewers.
--
-- All public fields below come from the official site (studio-haim.com):
-- services, contact details and the business base. The site does not publish
-- opening hours, so the row stays on availability_mode='by_appointment'
-- instead of inventing a schedule.
--
-- Idempotent: re-running the file does nothing once the slug exists.

insert into public.businesses (
  name,
  slug,
  category,
  description,
  city,
  address,
  neighborhood,
  service_area_type,
  service_mode,
  service_area_note,
  public_phone,
  public_whatsapp,
  opening_hours_text,
  availability_mode,
  opening_hours_structured,
  availability_note,
  timezone,
  website_url,
  social_url,
  ordering_url,
  status,
  is_founder_business,
  founder_position,
  launch_benefit_text,
  verified_at,
  published_at,
  last_reviewed_at,
  admin_notes
)
select
  'Studio Haim - בניית אתרים, מערכות וכלי AI',
  'studio-haim',
  'שירותים ומקצוענים',
  'Studio Haim הוא סטודיו דיגיטלי של חיים רפאל מבאר יעקב, שבונה אתרים, מערכות דיגיטליות וכלי AI לעסקים, לקהילות וליזמים. העבודה מתחילה באפיון הבעיה וממשיכה לבניית מוצר שאפשר להשתמש בו, לבדוק ולשפר. השירות ניתן מרחוק ובתיאום מראש.',
  'באר יעקב',
  null,
  null,
  'local',
  'online',
  'בסיס העסק בבאר יעקב · עבודה מרחוק בתיאום מראש',
  '050-586-3776',
  '050-586-3776',
  'בתיאום מראש',
  'by_appointment',
  null,
  null,
  'Asia/Jerusalem',
  'https://studio-haim.com',
  'https://www.facebook.com/HaimRafaelOfficial/',
  null,
  'published',
  false,
  null,
  null,
  now(),
  now(),
  now(),
  'העסק של חיים רפאל, שגם מפעיל את BY+. נוסף לבקשתו הישירה, והפרטים נלקחו מהאתר הרשמי studio-haim.com.'
where not exists (
  select 1 from public.businesses where slug = 'studio-haim'
);
