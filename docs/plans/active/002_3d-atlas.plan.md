# Plan 002: 3D Atlas

- **Status:** Draft (becomes Active when Jordan merges it)
- **Created:** 2026-12-26 · **Updated:** 2026-12-26
- **Supersedes:** [001 Prototype](../archive/001_prototype.plan.md)
- **Context:** [product vision](../../product/vision.md) · [design direction](../../design/README.md) · [3D mock canvas](https://claude.ai/artifact/AKtx9GawsdQdPxoBR4Y3xy) (private to Jordan)

## Changelog

- 2026-12-26 · v2 · After design research, the Globe and Raised Map become one scene (the Atlas mock). Added the flat or raised switch and the timeline to milestone 1, design rules for the 3D, and a test of the mock before building.
- 2026-12-26 · v1 · Created after Jordan picked the Raised Map and Globe from six 3D mocks.

## What we're building

A 3D atlas of the US economy for regular people. It shows economic data and trends across the country, and the big money projects changing it. Every number is real, sourced and dated.

What Jordan asked for:

- Raised Map and Globe at the core. The other mocks can appear at times.
- It has to look good.
- Show trends across the country, plus major financial or political projects.
- Try AI for models and analysis that regular people can use.
- Improve on the mocks and combine some, based on real examples rather than arbitrary choices.

## What changes from Plan 001

| | Plan 001 | Plan 002 |
| --- | --- | --- |
| Map | Flat, colored states | 3D map: taller and lighter means more, lit by a low sun with real shadows. One tap tilts it flat. |
| Way in | Home page of cards | One scene: a globe that zooms into the US map, with no page change |
| Content | Growth, jobs, industry mix | The same, plus a Projects layer |
| AI | Answers questions | Also runs tested models and explains what they found |
| Screens | Desktop only | Desktop and phone from the first milestone |

**Kept:** the data files, refresh script, checked queries, thread math and guide from the prototype, its colors and fonts, and the rule that AI never writes a number.

**Replaced:** `UsMap.tsx`, `MapApp.tsx` and the Home layout.

**PR #1 (the prototype) is still open.** Merge it first. This plan builds on its data and query code, and replaces its screens.

## The experience

One world, one scene. The Atlas mock (artboard 7 on the canvas) combines three of the six mocks: Globe, Raised Map and Time Machine.

1. **Globe.** The opening view. The US is lit and other countries stay dark until they have data. Zooming in is continuous; the page never changes.
2. **Map.** The same scene, closer. Pick a layer, tap a state, ask a question. A panel gives one plain sentence, then a ranking of five.
3. **Flat or Raised.** One switch tilts the map between flat color and raised blocks.
4. **Timeline.** Layers with history get a play button and a month slider. Playing Jobless shows April 2020 rise off the chart and fall back.

The mock has no ask bar yet. In the app it sits in the header.

**Later:** "Pull a thread" (The Machine) opens from a state card. State Town and Answer Stage are not in this plan; State Town's idea survives in the state card as "What it makes" bars with a tick for the US share.

![Atlas mock, map view](../../design/screenshots/3d/atlas.png)
![Atlas mock, globe view](../../design/screenshots/3d/atlas-globe.png)

## Design rules for the 3D

Each rule comes from something I looked at, not from taste alone.

| Rule | Where it comes from |
| --- | --- |
| Layers on one side, the selected place on the other, time along the bottom. Far less on screen than a pro tool. | [Palantir's Map app](https://palantir.com/docs/foundry/map/map-overview/) and its [timeline](https://palantir.com/docs/foundry/map/timeline/) |
| A flat view is always one tap away, and a ranking always sits beside the map. | A [study of raised maps](https://arxiv.org/abs/2006.14120) found people read them more accurately but more slowly than flat color, and tall blocks hide short ones. |
| One low sun and real shadows. Every block's top takes the same light, so color stays readable. | [Mapbox Standard](https://www.mapbox.com/blog/standard-core-style) lighting, and shaded population maps |
| Lighter means more, on every layer. | [Research on dark-mode maps](https://link.springer.com/article/10.1007/s42489-024-00171-z) and Esri's guidance for dark basemaps |
| Color follows the value, not the rank. Below zero turns rust. | So the legend is honest |
| Height is linear in the value and never capped. The timeline uses one fixed scale for every month. | So April 2020 visibly rises past the top of the scale |
| The globe is a plain lit model, not a dotted one. | Dotted globes copy a 2020 look (Stripe, GitHub) |
| Alaska and Hawaii sit at their real places. | It is a globe. See question 4. |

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

### 0. Test the mock

Five people try the Atlas mock on the canvas, including a kid and an adult who never studied economics. This costs nothing to build.

- **Done when:** most of them can say which state is highest within ten seconds and find the play button unprompted. If not, fix the design before milestone 1.

### 1. The world

The Atlas scene in the real app, on the existing data.

- Globe to map in one scene, the Flat or Raised switch, and the timeline.
- Layers: Growth, Hiring, Jobless, Comeback, Watch, Size.
- State card, ranking, ask box and Today's moves carried over from the prototype.
- Phone layout, reduced-motion support, and a plain 2D map with the same ranking when 3D can't run.
- **Done when:** it works on Jordan's phone and laptop, feels smooth there, every figure matches the checked queries, and lint, typecheck and build pass.

**Then repeat the five-person test on the real app.** If they don't poke around without being told to, fix that before milestone 2.

### 2. Projects

- First, a short spike on USAspending: which filters give real projects rather than routine payments, and what dollar cutoff leaves a readable map.
- Then the refresh script, `data/projects.json`, beacons and project cards.
- **Done when:** every project has a source link and a date, and Jordan has checked the private list.

### 3. The analyst

- Move the models into `src/lib/models/` with tests.
- Add checked queries for them, so the guide can answer "Which state is most like mine?"
- A "What changed" list after each data refresh.
- **Done when:** the guide has run with a real API key and answers ten set questions with no wrong number. The live model call has never been run.

### 4. Pull a thread

- The Machine opens from a state card, inside the same scene.
- **Done when:** it opens from the map and returns to it without a page change.

## Technical decisions

- **3D:** three.js directly, as in the mocks. One new dependency (plus its types), loaded only on the map screen. Port the mock scenes to TypeScript rather than pasting them in.
- **Drawing:** render only when something changes, to save battery. If a phone drops below 30 frames a second, turn shadows off first.
- **Download size:** in the mock, three.js is about 156 KB and the map shapes about 123 KB, both gzipped.
- **Phone testing without hosting:** run the dev server on the laptop and open it from the phone on the same Wi-Fi.
- **Numbers:** the 3D code gets its values from the checked queries. It never holds its own copy.
- **Stack:** otherwise unchanged from Plan 001. No database, accounts or hosting yet.

## Not in this plan

Prices and housing layers, counties, other countries' data, stocks, accounts, share cards and deployment. The [vision](../../product/vision.md) still covers them.

## Risks

| Risk | What we do |
| --- | --- |
| 3D is pretty but harder to read than a flat map | The ranking always sits beside it. The five-person test checks whether people read it correctly. |
| People look once and leave | Projects and "What changed" give new things to see between monthly releases |
| Slow on older phones | Test on a real phone in milestone 1. The mocks have only been checked in a test browser without a graphics card. |
| Alaska sits on the horizon and Hawaii off-screen in the default view | Small labels point to them, and the ranking flies to them. See question 4. |
| Project list goes stale | Show the date checked, and hide entries not checked in six months |

## Questions for Jordan

1. Is the definition of a project right? The plan assumes federal awards plus large private builds.
2. Is the combined Atlas mock the right look, with the ask bar in its header? It replaces the Ask Home page you chose in November.
3. Is it OK to start private builds as a list of about 25, checked by hand?
4. Is it OK that Alaska and Hawaii sit at their real places, not in boxes under the map?
