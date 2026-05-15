-- BY+ PR #95: business_slug_redirects — admin-triggered slug correction trail.
--
-- After a business is published, its public URL (/business/<slug>) may have
-- already been shared on WhatsApp, Facebook, and in print/promo materials.
-- The admin sometimes still needs to correct the slug (typo, bad
-- transliteration, rename). To keep the old links alive without polluting
-- the public catalog, every slug correction inserts a row here mapping the
-- old slug to the current canonical slug of the same business.
--
-- Resolution behavior (app side):
--   - /business/[slug] first tries to fetch a published row by slug.
--   - If not found, it looks up the slug here and 308-redirects to the
--     business's current slug — only if the target business still exists
--     and is published. Otherwise it falls through to 404.
--   - The static code-level fallback (PR #94, lib/business-slug-redirects.ts)
--     stays in place as a last resort.
--
-- Invariants enforced here:
--   - old_slug is unique across all redirects (one canonical destination
--     per old URL).
--   - old_slug never equals new_slug (no self-loops).
--   - Both columns are trimmed/lowercased before insert (app-side; we also
--     reject empty strings here for defense-in-depth).
--   - Cascade delete on businesses(id) so deleting a business cleans up
--     its redirect history automatically.
--   - RLS: anon can SELECT; admin writes via service role.
--
-- Privacy stance:
--   Because the RLS policy below grants anon SELECT on every row (URL
--   aliases are intentionally public), every column in this table is
--   publicly readable through the Supabase anon API. The schema therefore
--   deliberately contains NO admin identity, NO contact info, and NO
--   personal data. Specifically there is no `created_by` column — we
--   prefer to remove the risk at the schema level rather than depend on
--   column-level GRANTs that a future migration could accidentally undo.
--   The `source` column holds a fixed system tag ('admin_slug_correction')
--   and is safe to expose.

create extension if not exists "pgcrypto";

create table if not exists public.business_slug_redirects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  old_slug text not null,
  new_slug text not null,
  created_at timestamptz not null default now(),
  source text not null default 'admin_slug_correction',
  constraint business_slug_redirects_old_slug_unique unique (old_slug),
  constraint business_slug_redirects_old_slug_not_empty
    check (length(btrim(old_slug)) > 0),
  constraint business_slug_redirects_new_slug_not_empty
    check (length(btrim(new_slug)) > 0),
  constraint business_slug_redirects_no_self_loop
    check (old_slug <> new_slug)
);

create index if not exists business_slug_redirects_business_id_idx
  on public.business_slug_redirects (business_id);

create index if not exists business_slug_redirects_new_slug_idx
  on public.business_slug_redirects (new_slug);

alter table public.business_slug_redirects enable row level security;

drop policy if exists "Public can read slug redirects"
  on public.business_slug_redirects;

-- Anon SELECT is allowed because the public /business/[slug] route reads
-- this table with the anon key when resolving an unknown slug. Rows here
-- are not private — they're effectively public URL aliases. Every column
-- in this table is intentionally non-sensitive (see privacy stance above).
create policy "Public can read slug redirects"
on public.business_slug_redirects
for select
to anon
using (true);

comment on table public.business_slug_redirects is
  'Old → current slug aliases for published businesses. Populated by the admin slug-correction workflow. Read publicly by /business/[slug] to keep already-shared links alive after a slug edit. Schema deliberately contains no admin identity or personal data — every column is anon-readable via RLS.';

-- =====================================================================
-- Atomic slug correction RPC
--
-- The admin workflow has to do four DB writes for one logical change:
--   1. Rewrite chain aliases that pointed at the old slug → new slug.
--   2. Remove a stale alias keyed on the new slug pointing at this row.
--   3. Rename businesses.slug.
--   4. Insert (or upsert) the old → new alias.
--
-- Doing those as four separate JS calls would let a mid-flight failure
-- leave the catalog in a state where /business/<old-slug> 404s instead of
-- redirecting. Wrapping them in a SQL function makes the whole sequence
-- atomic — Postgres runs every function body in a single implicit
-- transaction, so either all four writes commit or none of them do.
--
-- security definer + an explicit search_path lets the function run with
-- table owner privileges (no need to grant table writes to the calling
-- role) while preventing search_path hijacking. Execute permission is
-- revoked from public/anon/authenticated; the service role (admin actions)
-- can still call it because Supabase's service role bypasses GRANT checks.
-- =====================================================================
create or replace function public.correct_business_slug(
  p_business_id uuid,
  p_old_slug text,
  p_new_slug text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if p_business_id is null then
    raise exception 'business_id is required' using errcode = '22023';
  end if;
  if p_old_slug is null or length(btrim(p_old_slug)) = 0 then
    raise exception 'old_slug is required' using errcode = '22023';
  end if;
  if p_new_slug is null or length(btrim(p_new_slug)) = 0 then
    raise exception 'new_slug is required' using errcode = '22023';
  end if;
  if p_old_slug = p_new_slug then
    raise exception 'old_slug and new_slug must differ' using errcode = '22023';
  end if;

  -- Step 1: chain aliases pointing at the old slug for this business now
  -- point at the new slug. Without this step, a chain alias would resolve
  -- to a now-stale slug and 404 on the follow-up fetch.
  update public.business_slug_redirects
  set new_slug = p_new_slug
  where business_id = p_business_id
    and new_slug = p_old_slug;

  -- Step 2: if the new slug was previously registered as an alias owned
  -- by this same business, drop that row. The slug is becoming canonical;
  -- it should not also appear as an alias for itself.
  delete from public.business_slug_redirects
  where old_slug = p_new_slug
    and business_id = p_business_id;

  -- Step 3: rename the business. The UNIQUE constraint on businesses.slug
  -- raises 23505 if another row already owns p_new_slug; the caller maps
  -- that to a 'duplicate' error for the admin UI.
  update public.businesses
  set slug = p_new_slug,
      last_reviewed_at = now()
  where id = p_business_id;

  if not found then
    raise exception 'business % not found', p_business_id using errcode = 'P0002';
  end if;

  -- Step 4: record the old slug as an alias for the new canonical slug.
  -- Upsert on old_slug so re-running the workflow after a transient error
  -- converges instead of failing on the unique constraint.
  insert into public.business_slug_redirects (
    business_id, old_slug, new_slug, source
  )
  values (
    p_business_id, p_old_slug, p_new_slug, 'admin_slug_correction'
  )
  on conflict (old_slug) do update set
    business_id = excluded.business_id,
    new_slug = excluded.new_slug,
    source = excluded.source;
end;
$$;

revoke all on function public.correct_business_slug(uuid, text, text)
  from public, anon, authenticated;

comment on function public.correct_business_slug(uuid, text, text) is
  'Atomically rename a business slug and record an old→new redirect. Called only by the admin server action via the service role.';
