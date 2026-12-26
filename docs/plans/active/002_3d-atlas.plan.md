# Plan 002: 3D Atlas

- **Status:** Draft (becomes Active when Jordan merges it)
- **Created:** 2026-12-26 · **Updated:** 2026-12-26
- **Supersedes:** [001 Prototype](../archive/001_prototype.plan.md)
- **Context:** [product vision](../../product/vision.md) · [design direction](../../design/README.md) · [3D mock canvas](https://claude.ai/artifact/AKtx9GawsdQdPxoBR4Y3xy) (private to Jordan)

## Changelog

- 2026-12-26 · v1 · Created after Jordan picked the Raised Map and Globe from six 3D mocks.

## What we're building

A 3D atlas of the US economy for regular people. It shows economic data and trends across the country, and the big money projects changing it. Every number is real, sourced and dated.

What Jordan asked for:

- Raised Map and Globe at the core. The other mocks can appear at times.
- It has to look good.
- Show trends across the country, plus major financial or political projects.
- Try AI for models and analysis that regular people can use.

## What changes from Plan 001

| | Plan 001 | Plan 002 |
| --- | --- | --- |
| Map | Flat, colored states | 3D map: height is the value, a glass sheet marks the US average |
| Way in | Home page of cards | Globe that flies down to the US map |
| Content | Growth, jobs, industry mix | The same, plus a Projects layer |
| AI | Answers questions | Also runs tested models and explains what they found |
| Screens | Desktop only | Desktop and phone from the first milestone |

**Kept:** the data files, refresh script, checked queries, thread math and guide from the prototype, its colors and fonts, and the rule that AI never writes a number.

**Replaced:** `UsMap.tsx`, `MapApp.tsx` and the Home layout.

**PR #1 (the prototype) is still open.** Merge it first. This plan builds on its data and query code, and replaces its screens.

## The experience

One world, not six apps. The camera moves; the page doesn't change.

1. **Globe.** The opening view. The US is lit and other countries stay dark until they have data. Tap to fly down.
2. **Raised Map.** The main screen. Pick a layer, tap a state, ask a question. A panel gives one plain sentence, then a ranking of five.
3. **Moments.** Two other mocks appear inside the map when they help:
   - **Time Machine:** a month slider on any layer that has history.
   - **The Machine:** "Pull a thread", opened from an industry.

State Town and Answer Stage are not in this plan. They stay on the canvas as ideas.

![Raised Map mock](../../design/screenshots/3d/raised-map.png)
![Globe mock](../../design/screenshots/3d/globe.png)

## Projects layer

**Working definition (please correct):** a project is big money tied to a place. That means federal awards, such as infrastructure and chip grants, and large private builds, such as factories and data centers.

| Kind | Source | Notes |
| --- | --- | --- |
| Federal awards | [USAspending API](https://api.usaspending.gov/docs/endpoints) | No key or account needed. Refreshed by script into `/data`. |
| Private builds | A hand-checked file, `data/projects.json` | About 25 to start. Each needs a primary source (company filing, company or state announcement) and a date checked. |

I found no free, open dataset of private builds that is clearly safe to reuse. The trackers I found are commercial, sign-up based or published by a political office. So we start small and check each entry by hand.

Rules:

- **Announced is not built.** Every private project shows a status: announced, under construction, open, paused or canceled.
- **Awarded is not spent.** Federal figures are labeled as money committed, not money paid out.
- **Don't add the two kinds together.** A factory can also have a federal grant, so a total would count money twice.
- **Neutral.** Name the program and the agency. Don't credit or blame a party or politician. Use the same size cutoff for every administration.
- **No claimed effects.** Don't say a project caused a change in jobs. Show them side by side.

On the map: a beacon per project, sized by dollars. Tapping one shows what it is, who pays, how much, its status and its source.

## The analyst

Code computes and tests each model. The AI chooses which finding is worth showing and explains it in plain words, using placeholders the app fills in.

Results of the first trials, on data through October 2026:

| Model | Result | Decision |
| --- | --- | --- |
| Comeback: jobs compared with Feb 2020 | Idaho +15.1%, US +4.6%. DC, Hawaii, Vermont and Massachusetts are still below. | Ship |
| Economic twins: states with similar industry mixes | Ohio's closest match is Minnesota. New York has no close twin. Works for the 29 states with complete data. | Ship, and say when data is missing |
| Watch: jobless rate against its low of the past year | 7 states are over the half-point line, but 22 were in June 2024. Too jumpy to call recessions. | Ship as "Watch", never as a recession alarm |
| Tourism share explains April 2020 job losses | Only true of Nevada and Hawaii. Without them the correlation falls from 0.49 to 0.07. | Don't ship as a rule |

A model ships only if it:

1. runs in code from `/data`, with a unit test;
2. was checked against past data, with the result written in this plan;
3. says on screen what it can't tell you.

No forecasts and no investment advice.

## Milestones

Each one is its own PR with screenshots.

### 1. The world

Raised Map and Globe in the real app, on the existing data.

- Layers: Growth, Jobs, Jobless, Size, Comeback, Watch.
- State card, ranking, ask box and Today's moves carried over from the prototype.
- Phone layout, reduced-motion support, and a plain 2D map with the same ranking when 3D can't run.
- **Done when:** it works on Jordan's phone and laptop, feels smooth there, every figure matches the checked queries, and lint, typecheck and build pass.

**Then test it with five people**, including a kid and an adult who never studied economics. If they don't poke around without being told to, fix that before milestone 2.

### 2. Projects

- First, a short spike on USAspending: which filters give real projects rather than routine payments, and what dollar cutoff leaves a readable map.
- Then the refresh script, `data/projects.json`, beacons and project cards.
- **Done when:** every project has a source link and a date, and Jordan has checked the private list.

### 3. The analyst

- Move the models into `src/lib/models/` with tests.
- Add checked queries for them, so the guide can answer "Which state is most like mine?"
- A "What changed" list after each data refresh.
- **Done when:** the guide has run with a real API key and answers ten set questions with no wrong number. The live model call has never been run.

### 4. Moments

- Time Machine slider and Pull a thread on the Raised Map.
- **Done when:** both open from the map and return to it without a page change.

## Technical decisions

- **3D:** three.js directly, as in the mocks. One new dependency (plus its types), loaded only on the map screen. Port the mock scenes to TypeScript rather than pasting them in.
- **Drawing:** render only when something changes, to save battery.
- **Numbers:** the 3D code gets its values from the checked queries. It never holds its own copy.
- **Stack:** otherwise unchanged from Plan 001. No database, accounts or hosting yet.

## Not in this plan

Prices and housing layers, counties, other countries' data, stocks, accounts, share cards and deployment. The [vision](../../product/vision.md) still covers them.

## Risks

| Risk | What we do |
| --- | --- |
| 3D is pretty but harder to read than a flat map | The ranking always sits beside it. The five-person test checks whether people read it correctly. |
| People look once and leave | Projects and "What changed" give new things to see between monthly releases |
| Slow on older phones | Test on a real phone in milestone 1. The mocks have only been checked in a test browser. |
| Project list goes stale | Show the date checked, and hide entries not checked in six months |

## Questions for Jordan

1. Is the definition of a project right? The plan assumes federal awards plus large private builds.
2. Is a Globe opening right, with the ask bar on top of it? It replaces the Ask Home page you chose in November.
3. Is it OK to start private builds as a list of about 25, checked by hand?
