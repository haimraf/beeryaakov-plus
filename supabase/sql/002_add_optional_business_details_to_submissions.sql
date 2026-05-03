-- Step 1.11: optional business details for business submissions.
--
-- These nullable columns are filled (when relevant) by business submitters
-- through the homepage form. They are only collected for admin review.
--
-- Public display will be handled later in Step 1.12 via a separate
-- public.businesses table and an explicit publish flow. Approving a
-- submission here does NOT make it visible to public site visitors.
--
-- Resident submissions leave all of these columns NULL.

alter table public.business_submissions
  add column if not exists business_address text null,
  add column if not exists neighborhood text null,
  add column if not exists public_phone text null,
  add column if not exists public_whatsapp text null,
  add column if not exists opening_hours_text text null,
  add column if not exists website_url text null,
  add column if not exists social_url text null;
