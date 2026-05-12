# BY+ Marketing Tracking Plan (Lightweight, UTM-First)

## Purpose (simple version)

BY+ is growing, and we need better measurement before adding more tracking tools.

This plan helps BY+:
- know where visitors came from,
- know which channels create real actions,
- eventually recommend smarter growth actions based on data,
- use paid promotion as a booster, not the main growth engine.

## Current context

- 35 published businesses
- 55 sitemap pages
- PR #61 merged
- Facebook boosted posts are currently running

## Scope of this PR

Planning/docs only.

- No tracking scripts added
- No analytics tools added yet
- No behavior changes in the app

## UTM naming rules

Use lowercase, consistent naming, and short campaign labels.

General format:

`?utm_source=<source>&utm_medium=<medium>&utm_campaign=<campaign>`

### Channel rules

- **Facebook paid posts**
  - `utm_source=facebook`
  - `utm_medium=paid`
  - `utm_campaign=<campaign_name>`
- **Facebook organic page posts**
  - `utm_source=facebook`
  - `utm_medium=organic`
  - `utm_campaign=page_post` (or specific post campaign)
- **Haim personal profile posts**
  - `utm_source=facebook`
  - `utm_medium=personal`
  - `utm_campaign=haim_profile` (or specific profile campaign)
- **WhatsApp owner invite links**
  - `utm_source=whatsapp`
  - `utm_medium=owner_invite`
  - `utm_campaign=free_listing`
- **Business card shares**
  - `utm_source=whatsapp`
  - `utm_medium=business_share`
  - `utm_campaign=business_card`
- **Community/group posts (where allowed)**
  - `utm_source=facebook`
  - `utm_medium=community`
  - `utm_campaign=group_post`
- **Direct owner outreach**
  - `utm_source=whatsapp` (or `email` if email is used)
  - `utm_medium=direct_outreach`
  - `utm_campaign=owner_recruitment`

## Concrete URL examples

Base URL example: `https://beeryaakov.plus/`

- **Facebook paid**  
  `https://beeryaakov.plus/?utm_source=facebook&utm_medium=paid&utm_campaign=founders_35`
- **Facebook organic page**  
  `https://beeryaakov.plus/?utm_source=facebook&utm_medium=organic&utm_campaign=page_post`
- **Personal profile**  
  `https://beeryaakov.plus/?utm_source=facebook&utm_medium=personal&utm_campaign=haim_profile`
- **WhatsApp owner invite**  
  `https://beeryaakov.plus/join?utm_source=whatsapp&utm_medium=owner_invite&utm_campaign=free_listing`
- **Business card share**  
  `https://beeryaakov.plus/business/<slug>?utm_source=whatsapp&utm_medium=business_share&utm_campaign=business_card`

## Key conversion events BY+ should track internally

These are the events that matter most for real growth outcomes:

- homepage view
- business detail view
- search performed
- zero-search result
- business card share
- WhatsApp click
- phone click
- navigation click
- external link click
- join page view
- join form submit

## Recommended future Smart Growth Loop

### Learn from:

- hot searches
- searches with no results
- business cards with high views but low actions
- business cards with low views but high actions
- businesses that receive shares
- traffic sources that convert
- Facebook paid vs organic vs WhatsApp performance

### Then recommend actions such as:

- “Recruit more plumbers”
- “Post about new food businesses”
- “Ask this business owner to share their card”
- “Improve this business card CTA”
- “Create a weekly ‘what residents searched for’ post”
- “Boost this post only if organic engagement is strong”

## Future tools roadmap (in order)

1. **UTM first**
2. **Vercel Web Analytics / Speed Insights second**
3. **Microsoft Clarity later**, with privacy masking
4. **Meta Pixel only after privacy/consent review**
5. **Bing Webmaster / IndexNow later**
6. **Ahrefs Free / Site Audit later**

## Privacy and data safety rules

- Do not send names, phone numbers, free-text form details, contact info, or private submission text to external analytics.
- Do not track sensitive form field contents.
- Meta Pixel and Microsoft Clarity require privacy/consent review before implementation.
- BY+ internal events remain the source of truth for business actions.

## Explicit “Not now” list

- Do not auto-post to Facebook/groups.
- Do not auto-message business owners.
- Do not auto-approve businesses.
- Do not add AI bot to the public site.
- Do not add heavy CRM/marketing automation yet.
- Do not add Meta Pixel before the tracking plan and privacy review.

## Non-goals / no-change confirmation

This plan does **not** change:

- app code
- DB/schema
- admin logic
- public UI
- SEO routes
- submissions
- analytics scripts
