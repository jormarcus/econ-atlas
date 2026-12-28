# Plan 001: Prototype

- **Status:** Superseded by [002 3D Atlas](../archive/002_3d-atlas.plan.md)
- **Created:** 2026-11-29 · **Updated:** 2026-12-26
- **Supersedes:** none
- **Context:** [product vision](../../product/vision.md) · [design direction and mocks](../../design/README.md)

## Changelog

- 2026-12-26 · v2 · Superseded by Plan 002 after the move to a 3D design.
- 2026-11-29 · v1 · Created from the product vision and the chosen mocks (Ask Home, Command Map).

## What we're building

An educational app that makes the economy explorable like a modern strategy game, but every number is real. US first, built to add countries later: model everything as a "place" (world > country > state > county).

Audience: curious people age 10 and up, news followers, students. Plain English everywhere. If a 12-year-old gets it, experts still enjoy it.

## First milestone: the prototype

Two pages, as in the chosen mocks (`docs/design/mocks/AskHome.html` and `CommandMap.html`):

- **Home:** a big "Ask anything about the economy" bar, trending question chips, a "Top answer" card (one-sentence headline, ranking, "See it on the map"), a "Today's moves" column of stat cards (RECORD / STREAK / TURN tags), and three small ranking cards (top 3 states each).
- **Map:** header (logo, Home, Map, small ask box); left rail of layers (Growth, Jobs, Prices, Housing, Flows); a US state map in the center (d3-geo + us-atlas, Albers USA) colored by the active layer, with clickable states; a right panel showing the selected state (key numbers, top industries with icons) or the current answer.
- **Pull a thread:** a button in the right panel. Pick an industry, move a slider from -30% to +30%, and see the ripple to other industries. It uses the Leontief inverse of BEA's national total requirements table (about 15 sectors), computed in the browser. Label it "Model, not a forecast".

The prototype's job is to test one thing: is poking the economy fun? Watch five people use it, including a kid and an adult who never studied economics.

## Data

- No database and no external services for now. Download real data from BEA and BLS (state GDP by industry, state unemployment and job growth, the national input-output table) and save it as JSON under `/data`, with a script in `/scripts` to refresh it.
- Every number shows its source and as-of date.
- Do not store FRED data: FRED's terms prohibit storing or caching its content. Go to the agencies directly.
- If a download needs a free API key, stop and ask.

## The guide (AI chat)

Uses the Anthropic API, with the key in `.env.local` as `ANTHROPIC_API_KEY`.

- **The model never invents numbers.** It picks from a small set of checked queries, which are typed functions over `/data`: `rank_places(metric, period, top)`, `compare(placeA, placeB, metric)`, `industry_mix(place)`, `pull_thread(industry, change)`.
- **It returns a typed answer spec (JSON)**: a headline with placeholders that the app fills from query results; blocks (`ranking`, `statCard`, `comparison`, `mapHighlight`, `threadResult`); follow-up questions; and actions (`flyTo`, `highlight`, `openThread`). The app renders blocks from fixed components.
- **If no query fits**, it says so and answers in words, labeled "explanation, not data".
- Neutral on politics. No investment advice.

```json
{ "headline": "{{1.name}} is adding jobs fastest, about {{1.vs_us}}x the US pace.",
  "blocks": [
    { "type": "ranking", "query": "rank_places", "args": { "metric": "jobs_growth", "period": "12m", "top": 5 } },
    { "type": "mapHighlight", "from": "ranking" } ],
  "followUps": ["Why the South and West?", "Show my state"],
  "actions": [{ "type": "flyTo", "from": "ranking" }] }
```

## Look and feel

- A dark, calm, modern strategy-game feel: map-focused like Palantir, but much less dense.
- Colors: background `#0e1216`, panels `#151b22`, borders `#27313c`, text `#e8edf2`, muted `#9aa7b4`, accent teal `#5eead4`, warm accent `#ffb454`.
- Fonts: Space Grotesk for headings and big numbers, Inter for text.
- Industry icons: simple line glyphs in colored rounded badges, one color per industry family.

Design rules:

- Lead with one plain sentence, then the visual.
- Compare to something familiar (the US average, "about $1 of every $6") and show change, not only size.
- Keep lists to about five items, with the rest behind "more".
- Use everyday words ("factories", not "manufacturing NAICS 31-33"), and keep the technical label behind a tap.
- Add a short "why it matters" line under charts.

## Stack

Next.js (App Router), TypeScript, Tailwind and shadcn/ui, with pnpm. No Supabase, Clerk, Vercel project or other services yet. It must run with `pnpm dev` locally.
