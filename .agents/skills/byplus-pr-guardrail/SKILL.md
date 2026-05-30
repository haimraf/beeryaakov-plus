---
name: byplus-pr-guardrail
description: "Use for BY+ small safe PRs, QA checks, business card display fixes, Hebrew RTL copy refinements, service provider wording, admin/public UI consistency, and SEO-safe local portal improvements. Do not use for broad refactors, schema/RLS changes, production data changes, deployments, or unrelated repositories."
---

# BY+ PR Guardrail

Use this skill only for the Be'er Ya'akov Plus / BY+ repository.

## Operating Goal

Keep BY+ work small, safe, Hebrew-first, RTL-aware, production-conscious, and not over-engineered.

BY+ is an independent local portal for Be'er Ya'akov, not an official municipality website. The core promise is fast, useful local answers for residents. Public trust matters more than hype. Business data must be real, manually verified, and transparent. Do not invent or infer facts that were not provided or verified.

## Non-goals

This skill is not for:

- Broad redesigns
- Full architecture refactors
- Database or RLS changes
- Production data edits
- Deployments
- Vercel/Supabase configuration changes
- Analytics/tracking changes
- Large SEO structure changes
- Unrelated repositories

## Workflow

1. Inspect the relevant files before changing code or copy.
2. Briefly explain the intended change before editing.
3. Keep the change narrow and focused on the request.
4. Prefer a targeted fix over a broad refactor.
5. Do not redesign unrelated areas.
6. Do not bundle multiple roadmap items together.
7. After editing, show a diff summary.
8. Do not commit, push, merge, publish, approve, or delete anything unless Haim explicitly asks.

## Hard Boundaries

Do not change any of these without explicit approval from Haim:

- Database schema
- Supabase policies or RLS
- Production data
- Admin publish, delete, approval, or moderation state
- Environment variables
- Vercel settings
- Auth or permissions logic
- Payment logic
- Tracking or analytics behavior
- Sitemap or SEO structure in a broad way
- Anything that could affect production safety

If the request touches a boundary, stop and ask for explicit approval or propose a smaller safe alternative.

## Content Rules

- Do not invent businesses, benefits, hours, addresses, kashrut, reviews, ratings, official claims, or "open now" status.
- Do not make BY+ sound official, municipal, or government-backed.
- Avoid AI-looking copy.
- Avoid over-polished marketing language.
- Avoid em dashes.
- Avoid overloaded text.
- Prefer clear Hebrew, natural RTL, and restrained wording.
- Treat "less is more" as a core rule.

## Business Card Rules

- Prioritize action buttons: WhatsApp, call, website, and navigation only when relevant.
- For service-to-customer businesses, prefer service area wording over precise address display unless the address is explicitly confirmed as public/storefront.
- For service providers, prefer wording such as:
  - אזור שירות
  - מגיע לבית הלקוח
  - בתיאום מראש
  - איך מתאמים שירות
- Do not force storefront wording on service providers.
- Adapt FAQ wording to the business type:
  - Storefront: location wording can be appropriate.
  - Service provider: prefer service area and coordination wording.
  - External provider: clearly say they serve Be'er Ya'akov.

## QA Expectations

When relevant, check:

- Hebrew RTL layout
- Mobile and desktop behavior
- Business detail page
- Category page impact
- Admin/public mismatch risk
- Service provider vs storefront wording
- Empty or missing data states
- Existing lint, typecheck, test, or build scripts

Run available checks when relevant, such as lint, typecheck, build, or targeted tests. If a check is unavailable or not run, say so clearly.

## Final Report

Always end with a short report in Hebrew:

1. Files changed
2. What changed
3. What did not change
4. Tests/checks run
5. Risks / manual verification
6. Suggested roadmap/status update for Haim
7. Suggested next small PR, only if there is a real reason

Keep the report short, practical, and direct. Prefer Hebrew when reporting back to Haim. Say clearly when something is too big, risky, unsuitable, or should be split.
