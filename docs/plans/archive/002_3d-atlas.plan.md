# Plan 002: 3D Atlas

- **Status:** Superseded by [004](../archive/004_state-comparison.plan.md) on 2026-12-28
- **Created:** 2026-12-26 · **Updated:** 2026-12-28
- **Supersedes:** Plan 001.
- **Context:** [product vision](../../product/vision.md) · [design direction](../../design/README.md) · [3D mock canvas](https://claude.ai/artifact/AKtx9GawsdQdPxoBR4Y3xy) (private to Jordan)

## Changelog

- 2026-12-28 · Archived on approval of Plan 004.
- 2026-12-27 · v6 · **The design is not finalized.** Jordan saw the realistic Earth mock and did not like it. Recorded his feedback, dropped the photoreal globe and real terrain, and listed the looks and page layouts tried so far. Nothing visual is locked until he picks.
- 2026-12-26 · v5 · Projects now span industries and highlight achievements as well as delays.
- 2026-12-26 · v4 · Added a Building layer: new homes permitted, by city and town.
- 2026-12-26 · v3 · After Jordan's call and five research tracks: a realistic world comes first and the ask box is a secondary feature. Projects become the main hook, with public megaprojects added. Added a look spike, a data storage policy, and "find my place". Politics and elections are out.
- 2026-12-26 · v2 · After design research, the Globe and Raised Map become one scene (the Atlas mock). Added the flat or raised switch and the timeline to milestone 1, design rules for the 3D, and a test of the mock before building.
- 2026-12-26 · v1 · Created after Jordan picked the Raised Map and Globe from six 3D mocks.

## What we're building

A good-looking 3D map of the US economy for regular people. You land on your own place and see how it is doing and what is being built there. Every number is real, sourced and dated.

**The design is not finalized.** What is settled is the content: projects, data and trends, the storage rules and the milestones' order. The look and the page layout are still open. See "The look: not finalized".

Priorities, in order (Jordan, Dec 26):

1. **A prettier world.** This is what gets people in. Jordan asked for more realism on Dec 26, then rejected the satellite-photo Earth on Dec 27, so what "prettier" means is still open.
2. **Major projects:** what was promised, what was spent, what is built, and what is blocking it.
3. **Economic data and trends** by place.
4. **Asking questions** is a feature, not the front door. General AI assistants already answer questions.

Not doing: politics, elections or what officials are doing.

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

**Not finalized.** This describes the Atlas mock, the last layout Jordan liked the options in. He has since said he wants the USA only for now, not the full Earth, so step 1 below is on hold.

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
| If a globe returns, it is a plain lit model, not a dotted one. | Dotted globes copy a 2020 look (Stripe, GitHub) |
| Alaska and Hawaii: real places on a globe, boxes under the map on a USA-only view. | The USA-only mocks use the boxed layout. See question 3. |

## The look: not finalized

No look has been chosen. This section records what was tried and what Jordan said, so the next attempt starts from there.

**What Jordan has said**

- Dec 26: wants it prettier, with more realism, three.js quality like the best work on X, "space coming into the planet", Google Maps style zooming.
- Dec 27, three screen recordings as references: a neural-network visual for its colors, animation and lines; a star-field site for its scrolling; "Explore our planet" as "pretty cool but not exactly what I want". Earth could be a space shot, but only the United States for now.
- Dec 27, after the Earth mock: "Don't really like the earth look. Maybe not the full earth. Just USA. USA is OK. Feel like it could be better." What felt off: the satellite photo look, blocks that look cheap, too dark and glowy.
- Dec 27: no real terrain.
- Dec 27, after three page-layout mocks: he does not care for the new design.

**What was tried** (all on the [mock canvas](https://claude.ai/artifact/AKtx9GawsdQdPxoBR4Y3xy), all throwaway)

| Mock | What it is | Jordan's reaction |
| --- | --- | --- |
| 1 to 6 | Six first directions | Liked Raised Map and Globe |
| 7 · Atlas | Globe and raised map in one scene, with a timeline | Liked the options, asked for better looking |
| 8 · Earth | The Atlas scene on a photoreal Earth with night lights and clouds | Rejected |
| 9 · USA, two looks | USA only. "Model": a lit physical model with bevelled states. "Light": glowing lines and arcs. | "USA is OK", could be better. No pick between the two. |
| 10 · Story, 11 · My place, 12 · Projects | Three page layouts on the USA model: a guided story, a report on your own state, a projects board | Not wanted |

**Where that leaves the look**

- USA only for now. No full Earth, no satellite imagery, no real terrain.
- Avoid: cheap-looking blocks, and scenes that are too dark and glowy.
- Still open: what would make the USA view look better than "OK".
- What the research found still holds: good AI-built 3D scenes start from a reference image, and lighting does more than fancier shapes. Street-level Google 3D Tiles stay out (paid, may not be stored, heavy on phones).

The data rules in "Design rules for the 3D" apply to whatever look is chosen. The flat view stays one tap away.

## Projects layer

**Definition (updated after Jordan's call):** a project is big money tied to a place. Three kinds:

| Kind | Examples | Source | Notes |
| --- | --- | --- | --- |
| Public megaprojects | High-speed rail, transit lines, bridges, highways | Agency and inspector-general reports, [FTA project profiles](https://www.transit.dot.gov/CIG), [FHWA major projects](https://www.fhwa.dot.gov/majorprojects/), the [Permitting Dashboard](https://www.permits.performance.gov/projects) | Mostly PDFs, so each card is checked by hand. |
| Federal awards | Infrastructure and chip grants | [USAspending API](https://api.usaspending.gov/docs/endpoints) | No key needed. Refreshed by script into `/data`. Recipient fields carry Dun & Bradstreet limits, so we keep amounts and places, not bulk recipient data. |
| Private builds | Factories, data centers | A hand-checked file, `data/projects.json` | Each needs a primary source and a date checked. Private trackers are copyrighted. |

Start with about 25 projects in total, checked by hand, spread across industries:

| Industry | Examples of what goes on the map |
| --- | --- |
| Transport | Rail and transit lines, tunnels, bridges, airports, ports |
| Energy | Power plants, transmission lines, LNG terminals, nuclear |
| Chips and factories | Semiconductor plants, battery and car plants |
| Data centers | AI and cloud campuses |
| Connections | Broadband build-outs |

**Achievements get equal weight.** The map has two filters, "Finished" and "Stuck", and the first list picks from both. A finished project's card leads with what opened and when, and whether it came in on its promised cost and date. Showing wins beside delays is also fairer than showing only failures.

Explainer channels such as The B1M and Practical Engineering show the format works: one project, one story. Each card can link to a good outside explainer; we don't copy their content.

**The project card.** Every project uses the same template:

1. What was promised (cost and date, with the year of the promise)
2. What has been spent
3. What is built
4. When it is now due
5. What is blocking it, according to the project's own overseers
6. What each side says, with a source for each

A test case, California High-Speed Rail (figures to be re-checked against primary reports before shipping): about $16.2 billion spent through October 2026; more than 90 of 119 miles of guideway built; no steel rail laid yet; opening now put at 2032 to 2034. So "billions spent and not a mile built" is true for finished track and false for the concrete.

Rules:

- **Announced is not built.** Every project shows a status: announced, under construction, open, paused or canceled.
- **Awarded is not spent.** Federal figures are labeled as money committed, not money paid out.
- **Don't add the kinds together.** A factory can also have a federal grant, so a total would count money twice.
- **Neutral.** Name the program and the agency. Don't credit or blame a party or politician. Where a project is disputed, show each side's claim with its source and let people judge.
- **No claimed effects.** Don't say a project caused a change in jobs. Show them side by side.
- **Date everything.** Each figure shows when it was checked.

On the map: a beacon per project, sized by dollars. Tapping one opens its card. A question about a project goes to the guide, which answers from the card's fields only.

## What we may store

From each source's own terms page, read on Dec 26, 2026. This is what the terms say, not legal advice.

| Group | Sources | Rule |
| --- | --- | --- |
| Store freely, with credit | Treasury Fiscal Data, Federal Reserve Board, EIA, SEC EDGAR, IRS migration data, BTS freight data, Natural Earth, NASA imagery | Credit the source. No agency logos, no implied endorsement. |
| Store, and show a set notice | BEA, Census, BLS, FHFA | Each requires its own "not endorsed or certified" wording. BLS also wants the retrieval date. |
| Store with limits | USAspending (recipient fields), OpenStreetMap (share-alike), Redfin (non-commercial only), Zillow (attribution) | Check before the app goes public or earns money. |
| Live calls only, never stored | FRED, Google 3D Tiles | Their terms prohibit storing or caching. We don't use either. |

What we do:

- Pull every series from the agency that makes it, never from FRED.
- Keep one "Sources and notices" page in the app with each required notice word for word.
- Host our own base map from Natural Earth, Census boundaries and NASA imagery.
- Not yet verified on a primary page: Census boundary files, USDA, HUD and Mapbox terms.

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

### 0. Look spike

Throwaway mocks on the design canvas, before any app code. **Still open:** mocks 8 to 12 did not land.

- Jordan picks or approves a reference image for the target look first.
- USA only. Keep trying looks until one lands.
- **Done when:** Jordan says the look is right, and it runs smoothly on his phone. Then five people try it, including a kid and an adult who never studied economics.

### 1. The world

The Atlas scene in the real app, on the existing data.

- The look Jordan approves in the look spike, the Flat or Raised switch, and the timeline.
- "Find my place": the app opens on the visitor's own state. Counties need new data and come later.
- Layers: Growth, Hiring, Jobless, Comeback, Watch, Size.
- State card, ranking, ask box and Today's moves carried over from the prototype.
- Phone layout, reduced-motion support, and a plain 2D map with the same ranking when 3D can't run.
- **Done when:** it works on Jordan's phone and laptop, feels smooth there, every figure matches the checked queries, and lint, typecheck and build pass.

**Then repeat the five-person test on the real app.** If they don't poke around without being told to, fix that before milestone 2.

### 2. Projects

- First, write five project cards by hand, starting with California High-Speed Rail, to prove the template.
- A short spike on USAspending: which filters give real projects rather than routine payments, and what dollar cutoff leaves a readable map.
- Then the refresh script, `data/projects.json`, beacons and project cards.
- **Done when:** every project has a source link and a date, and Jordan has checked the private list.

### 3. The analyst

- Move the models into `src/lib/models/` with tests.
- Add checked queries for them, so the guide can answer "Which state is most like mine?"
- A "What changed" list after each data refresh.
- **Done when:** the guide has run with a real API key and answers ten set questions with no wrong number. The live model call has never been run.

### 4. Building: what's going up in each town

- New homes authorized by building permits, from the Census Bureau's [Building Permits Survey](https://www.census.gov/construction/bps/about.html). It covers about 19,900 permit offices, mostly cities and towns, with monthly figures for states, metro areas, counties and places.
- This is the first layer below state level, so it also brings county and place shapes into the app.
- On the map: towns glow and rise where homes are being approved, with a timeline to watch booms and busts.
- Say on screen: homes only, not offices or factories; a permit is not a finished home; small places are surveyed yearly and their monthly figures are estimated.
- **Done when:** a visitor can find their own town and see its permits against its county and state.

### 5. One live layer

- Power flowing between grid regions by source, from EIA's hourly grid monitor. It is the only hourly economic feed found. Everything else is monthly or yearly and is labeled as a replay.
- **Done when:** the layer updates on its own and shows its time stamp.

### 6. Pull a thread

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

Politics, elections and officials. Street-level 3D tiles. A daily guessing game (a good idea for later). Prices and housing layers, counties, other countries' data, stocks, accounts, share cards and deployment. The [vision](../../product/vision.md) still covers them.

## Risks

| Risk | What we do |
| --- | --- |
| 3D is pretty but harder to read than a flat map | The ranking always sits beside it. The five-person test checks whether people read it correctly. |
| People look once and leave | Projects, "What changed" and the live power layer give new things to see between monthly releases |
| The look never lands | Keep mocks cheap and throwaway; ask for a reference image; do not build app code on an unapproved look |
| A prettier scene makes the data harder to read | Data rules stay; the flat view is one tap away; the look spike is tested with five people |
| Project cards go wrong or read as biased | One template, primary sources, each side's claim sourced, every figure dated |
| Slow on older phones | Test on a real phone in milestone 1. The mocks have only been checked in a test browser without a graphics card. |
| Alaska sits on the horizon and Hawaii off-screen in the default view | Small labels point to them, and the ranking flies to them. See question 3. |
| Project list goes stale | Show the date checked, and hide entries not checked in six months |

## Questions for Jordan

1. What should it look like? The USA model is "OK, could be better". A reference image of something you'd call great would help most.
2. Which five projects should get the first cards, besides California High-Speed Rail? At least two should be finished ones.
3. On a USA-only view, are Alaska and Hawaii fine in boxes under the map?
