# BY+ backlog

Light tracker for follow-up work intentionally deferred out of the current PR.

## feat/dynamic-hot-category-surface

**Purpose:** Make the homepage "קטגוריות לתושבים" / category surface more
dynamic based on real signals, instead of the current hardcoded category
list and static copy.

**Possible signals (any subset, no fixed scope yet):**

- Categories with the most currently-published businesses
- Categories with recent additions (last 7 / 30 days)
- Categories with at least one business currently open now
- Categories with the highest search / click events, if those are already
  being tracked in funnel events
- Seasonality (e.g. אירועים ופנאי around חגים, בית ותיקונים after winter)
- Manual admin override / pinning for editorial moments

**Explicitly out of scope for now:**

- No new analytics system just to power this surface
- No new Supabase queries that scan large tables on each homepage render
- No schema changes
- No dynamic ranking in this PR — the current category chips remain
  static, useful, honest, and scroll-to-results

**Why deferred:** PR #123 only refreshes the public visual language and
wires the existing chips to behave like the rest of the search filters.
Anything that pretends to be a live "trending" signal without real data
would mislead residents, so the copy on the homepage was rewritten to
make it clear these are common category shortcuts, not real-time trends.
