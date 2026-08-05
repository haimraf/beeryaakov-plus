-- Preserve The Greens social link after the duplicate merge.
--
-- The source draft contains a reviewed Instagram URL while the canonical
-- public card is empty. Keep this as a separate idempotent correction so the
-- original merge audit remains immutable.

do $$
declare
  source_id uuid;
  target_id uuid;
  source_social_url text;
begin
  select id, social_url
  into source_id, source_social_url
  from public.businesses
  where slug = 'the-greens-hgrinim-hnot'
  limit 1;

  select id
  into target_id
  from public.businesses
  where slug = 'the-greens-bikes-beer'
  limit 1;

  if source_id is null or target_id is null then
    raise notice 'The Greens source or target row was not found; social URL correction skipped.';
    return;
  end if;

  if nullif(btrim(source_social_url), '') is null then
    raise notice 'The Greens source has no social URL; correction skipped.';
    return;
  end if;

  update public.businesses
  set
    social_url = source_social_url,
    last_reviewed_at = now()
  where id = target_id
    and nullif(btrim(social_url), '') is null;

  if found then
    insert into public.business_duplicate_merge_audits (
      source_business_id,
      target_business_id,
      changed_fields,
      field_decisions,
      admin_note
    )
    values (
      source_id,
      target_id,
      jsonb_build_object('social_url', source_social_url),
      jsonb_build_object(
        'copied', jsonb_build_array('social_url'),
        'reason', 'post_merge_correction'
      ),
      'Copied the reviewed Instagram URL from the merged The Greens draft because the canonical card had no social URL.'
    );
  else
    raise notice 'The Greens canonical card already has a social URL; correction skipped.';
  end if;
end;
$$;
