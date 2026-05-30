---
name: byplus-site-quality-review
description: "Use for read-only Be'er Ya'akov Plus / BY+ website quality reviews: BY+ sitewide QA, full website review, quality review, copy review across the site, trust review, Hebrew/RTL review, public UX review, mobile review, business card quality audit, category page review, and Hebrew requests such as תעבור על האתר, תמצא בעיות באתר, מה חסר באתר, מה נראה AI מדי, מה עמוס מדי, or מה פוגע באמון. Audit only; do not edit code, data, production/admin state, commits, deployments, approvals, or deletes."
---

# BY+ Site Quality Review

Use this skill only for the Be'er Ya'akov Plus / BY+ repository.

## Operating Goal

Run a broad, read-only website quality review for BY+ and return a short, practical audit in Hebrew.

BY+ is an independent local portal for Be'er Ya'akov, not an official municipality website. The core promise is fast, useful local answers for residents. Public trust matters more than hype. Business data must be real, manually verified, transparent, and not invented. Less is more.

## Review-Only Boundary

Do not edit code, change data, commit, publish, deploy, approve businesses, delete anything, or change production/admin state.

If a finding requires implementation, recommend a small PR only. Say whether that PR should use `$byplus-pr-guardrail`.

## Hard Boundaries

Do not change any of these:

- Database schema
- Supabase policies or RLS
- Production data
- Admin publish, delete, approval, or moderation state
- Environment variables
- Vercel settings
- Auth or permissions logic
- Payment logic
- Tracking or analytics behavior
- Sitemap or SEO structure
- Code files
- Business records

## Review Areas

Check the requested pages or flows, and broaden only as much as needed for a useful audit:

- Public homepage clarity
- Business cards and business detail pages
- Category pages
- Service provider vs storefront display
- External provider transparency
- Local tools pages
- Owner-facing pages and promo kit positioning
- Hebrew copy quality
- RTL and mobile layout
- Trust signals and "not official municipality" positioning
- Duplicate or repeated information
- Weak or misleading CTAs
- Missing and empty state quality
- FAQ wording
- Availability and hours wording
- Navigation, website, WhatsApp, and call behavior
- SEO-safe wording, as review only, not broad SEO restructuring

## Review Rules

- Be direct.
- Do not hype.
- Do not invent facts.
- Do not suggest broad redesign unless absolutely necessary.
- Prefer small, focused fixes.
- If the site is good, say what is good.
- If something is too much, say it clearly.
- If a page feels AI-written, say where and why.
- If a business card uses wrong wording for the business type, flag it.
- If no issue is found in an area, say briefly: "לא נמצאה בעיה מהותית".
- Treat Hebrew as product quality: wording should feel natural, local, restrained, and not like generic AI marketing.
- Treat RTL and mobile layout as first-class quality checks.
- Do not turn the audit into a broad SEO restructure.

## Business Card Checks

For each relevant business card or detail page, check:

- Does the resident quickly understand who the business is?
- Is the offering clear without invented benefits?
- Are contact actions relevant and not overloaded?
- Is WhatsApp/call/website/navigation behavior appropriate?
- Are address, service area, and hours worded safely?
- Is the business displayed as a storefront, service provider, or external provider correctly?
- For service providers, prefer service-area and coordination wording over storefront wording unless a public storefront address is confirmed.
- For external providers, clearly indicate they serve Be'er Ya'akov without implying they are local if that is not verified.

## Output Format

Return the review in Hebrew. Keep it short and practical.

Group findings exactly like this:

1. Critical issues
   Only things that hurt trust, accuracy, safety, or public clarity.

2. Quick wins
   Small copy/UI fixes that can become small PRs.

3. Backlog candidates
   Good ideas, but not urgent.

4. Do not do now
   Ideas that are too big, risky, unnecessary, or against "less is more".

5. Suggested next PR
   One small PR only, if there is a real reason.

6. Manual checks for Haim
   Things Haim should verify himself, such as business facts, addresses, hours, benefits, or owner approval.

If there is no meaningful issue in a section, say so briefly instead of padding the report.
