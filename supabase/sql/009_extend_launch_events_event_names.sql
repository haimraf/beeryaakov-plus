-- BY+ Launch Intelligence v2
-- Step 1.16: extend launch_events.event_name allow-list to match the client
-- (lib/launch-events.ts). Until this runs, six event names — share_cta_click,
-- share_native_click, copy_business_link_click, copy_business_text_click,
-- invite_business_click, zero_search_invite_click — were silently rejected
-- by the check constraint, so the admin dashboard under-counted shares and
-- the launch-funnel loop.

alter table public.launch_events
  drop constraint if exists launch_events_event_name_check;

alter table public.launch_events
  add constraint launch_events_event_name_check
  check (
    event_name in (
      'business_card_view',
      'business_detail_view',
      'whatsapp_click',
      'phone_click',
      'waze_click',
      'google_maps_click',
      'website_click',
      'social_click',
      'share_business_click',
      'share_cta_click',
      'share_native_click',
      'copy_business_link_click',
      'copy_business_text_click',
      'update_business_click',
      'report_mistake_click',
      'send_to_business_owner_click',
      'invite_business_click',
      'zero_search_invite_click'
    )
  );
