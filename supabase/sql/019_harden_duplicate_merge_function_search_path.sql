-- Lock the duplicate-merge RPC search path.
--
-- The function is service-role only, but an explicit search_path avoids
-- resolving unqualified built-ins or objects through a mutable role setting.

alter function public.merge_duplicate_business_draft(
  uuid,
  uuid,
  jsonb,
  jsonb,
  text
) set search_path = pg_catalog, public;
