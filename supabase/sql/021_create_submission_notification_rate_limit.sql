-- Persistent hourly budget for admin submission-notification emails.
--
-- Apply this migration before enabling Resend notifications in production.
-- The claim function is service-role only: public clients cannot call it
-- directly to exhaust the budget, and the table stores timestamps only.

create table if not exists public.submission_notification_claims (
  id bigint generated always as identity primary key,
  claimed_at timestamptz not null default now()
);

create index if not exists submission_notification_claims_claimed_at_idx
  on public.submission_notification_claims (claimed_at desc);

alter table public.submission_notification_claims enable row level security;

revoke all on table public.submission_notification_claims from public;
revoke all on table public.submission_notification_claims from anon;
revoke all on table public.submission_notification_claims from authenticated;

create or replace function public.claim_submission_notification(
  p_max_per_hour integer default 20
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_max_per_hour integer;
  v_recent_claims integer;
begin
  v_max_per_hour := least(greatest(coalesce(p_max_per_hour, 20), 1), 100);

  -- Serialize claims across every server instance so concurrent requests
  -- cannot all observe the same pre-limit count and overshoot the budget.
  perform pg_advisory_xact_lock(hashtext('byplus:submission-notification'));

  delete from public.submission_notification_claims
  where claimed_at < now() - interval '1 hour';

  select count(*)
  into v_recent_claims
  from public.submission_notification_claims
  where claimed_at >= now() - interval '1 hour';

  if v_recent_claims >= v_max_per_hour then
    return false;
  end if;

  insert into public.submission_notification_claims default values;
  return true;
end;
$$;

revoke all on function public.claim_submission_notification(integer) from public;
revoke all on function public.claim_submission_notification(integer) from anon;
revoke all on function public.claim_submission_notification(integer) from authenticated;
grant execute on function public.claim_submission_notification(integer) to service_role;

comment on table public.submission_notification_claims is
  'Timestamps of claimed admin submission-notification email slots; no submitter data.';
comment on function public.claim_submission_notification(integer) is
  'Atomically claims one hourly submission-notification email slot. Service-role only.';
