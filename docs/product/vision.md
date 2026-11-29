# Econ Atlas: product vision

Copied on Nov 29, 2026 from the live doc (https://claude.ai/artifact/535DK7iAMB6QTod3xaaVN1), with decisions made later that day folded in. Building starts from the plans in [../plans/](../plans/README.md).

## The big idea

**A living map of the economy that anyone can explore, click and ask about. It looks like a modern strategy game, but every number is real.**

- **The problem.** People hear "GDP grew 2.8%" or "the Fed cut rates" every day but can't see what it means. The data is free and detailed, but it sits in government spreadsheets built for economists. The tools that make it readable (Bloomberg, Macrobond, Oxford Economics) are paid and built for professionals.
- **The insight.** Games like Factorio, Anno and Cities: Skylines already teach millions of people how economies work: resources flow, industries feed each other, infrastructure unlocks growth. Econ Atlas borrows that visual language (nodes, flows, zoom levels, a timeline you can scrub) and points it at the real economy.
- **Why now.** AI can explain data in plain English, grounded in the numbers on screen. Government data is free and good enough for a live app. Browser graphics make animated maps cheap. One person building with AI can ship what used to need a team.
- **Scope.** The US comes first, but the app is not US-only. Everything is modeled as a place (world > country > state > county), so adding countries later is a data job, not a redesign.

## Who it's for

Anyone curious, from about age 10 up. The app speaks in one plain voice at a 12-year-old's level, and experts still enjoy it.

| Persona | Who they are | Questions they bring |
| --- | --- | --- |
| News follower | 22-45, reads headlines, has a 401(k) | Is the economy actually good? Why is rent so high? What does a rate cut do to me? |
| Curious kid | 10-14, plays Minecraft, Roblox or city builders, often with a parent | Where does my food come from? What does my state make? Why do prices go up? |
| Student | High school or college econ, plus their teacher | How does GDP work? Show me supply chains for real. |
| Mover | Weighing a job or a move | Where are jobs growing? Where does my paycheck go furthest? |
| Investor-curious | Getting back into stocks | Which industries and states are booming? |
| Local booster | Proud of, or worried about, their town | What does my county make? Where does federal money here go? |

Design rule: every screen answers one plain-English question in under ten seconds, then lets people dig deeper.

## Core experience (decided)

Two pages, kept simple for now:

- **Home:** the ask bar, today's top answer, today's moves, and a few rankings. Inspired by StatMuse: ask in plain words and get a sentence first, then the numbers.
- **Map:** layers on the left (growth, jobs, prices, housing, flows), the map in the middle, and answers and place details on the right. "Pull a thread" lives in the right panel.

Asking a question or tapping a card on Home opens the Map with the answer in the panel and the map highlighting it.

The UI direction is a modern strategy-game look: a real map, calm and dark, less dense than Palantir. See [../design/README.md](../design/README.md).

## What makes it fun

- **Pull a thread.** Shrink or grow one industry and watch the ripple run through its suppliers. This is the core toy, built on the same input-output tables economists use for impact studies.
- **Things move.** Arcs pulse, hotspots glow where something changed, and new data releases land with a small animation.
- **Rankings and records.** "Fastest-growing states" or "biggest factory states": top 3s are instantly engaging.
- **Daily puzzle (later).** "Which state's economy is this?" Show an industry fingerprint and have people guess, Wordle-style.
- **Compare.** Put two states, or your state and the US, side by side.
- **Shareable cards.** Any view exports as a clean image.

## Spotting what's interesting

An insight engine runs after each data refresh. It scores every series for how unusual its latest change is and surfaces only the top findings:

| Pattern | Example (illustrative) | Detection |
| --- | --- | --- |
| Big mover | "Idaho added jobs 3x faster than the US" | Change vs. the series' own history |
| Record | "Highest Florida home prices on record" | New high or low over 10+ years |
| Turning point | "Michigan factory jobs started growing again" | Trend reverses for 3+ periods |
| Split from the pack | "Rents falling in Austin while rising nationally" | Place moving opposite to the US or its peers |
| Streak | "Inflation has cooled 6 months in a row" | Same-direction runs |
| Odd one out | "North Dakota's economy is 20% energy" | Outliers in industry mix |

Findings show up as map hotspots and "Today's moves" cards. The engine computes every finding; the AI only writes the headline around the numbers it's given. It starts with states only and three patterns (big mover, record, streak).

## Economic content and data

All of it is free public data. Timing is approximate.

| Layer | What it shows | Finest detail | Source |
| --- | --- | --- | --- |
| Growth | GDP, total and by industry | State (quarterly), county (yearly) | BEA |
| Jobs | Unemployment, job gains, jobs by industry | County | BLS (LAUS, QCEW) |
| Prices | Inflation; food, gas, rent | National + ~20 metros | BLS CPI |
| Paychecks | Wages adjusted for inflation | Metro, by occupation | BLS OEWS |
| Housing | Home prices, rent | Metro | FHFA, Census ACS |
| Rates | Fed funds rate, yield curve | National | Federal Reserve, Treasury |
| People | Income, age, education, housing cost burden | Census tract | Census ACS |
| Industry links | Who buys from whom | National, ~70 industries | BEA input-output tables |
| Goods flows | Freight between regions | ~130 regions | FHWA Freight Analysis Framework |
| People flows | Moves and income between counties | County pairs | IRS migration data |
| Federal money | Every federal contract and grant | Zip code | USAspending |
| Construction | Building permits | County / city | Census |
| World trade | State exports by country | State x country | Census trade data |

Every number in the app shows its as-of date. FRED is good for browsing, but its terms prohibit storing its content, so data loads from the agencies directly. For later global work, the OECD's inter-country input-output tables cover 76 countries and 45 industries.

## The AI guide

The guide uses gen AI to understand questions and explain answers, but every number comes from a tested query and every answer is built from a fixed set of components.

1. **Checked queries:** tested, parameterized functions such as `rank_places`, `compare`, `industry_mix` and `pull_thread`.
2. **The model plans.** It picks queries and fills their parameters, using the current place, page and year as context.
3. **Typed answers.** It returns a headline, blocks and follow-ups. The app renders each block from fixed components (ranking, stat card, comparison, map highlight, thread result).
4. **Actions.** The answer can drive the app: fly the map to a place, highlight states, open a thread.
5. **Fallback.** When nothing fits, it says so, or answers in words labeled "explanation, not data".

The rule that ties it together: the model writes the headline with placeholders, and the app fills in the numbers, so the AI cannot misstate a figure.

**Why, not just what.** The data says what happened. For the why, the guide draws on a small curated library of events (2008, COVID, rate cycles) and concept explainers, shown separately from the data.

**Cost.** Common "explain this" answers are cached. Typed questions have a per-visitor limit and a monthly spending cap.

## The hard parts

| Problem | Why it's real | What the plan does |
| --- | --- | --- |
| Fun for five minutes | Economic data changes monthly at best | Lead with pull-a-thread; test it in a throwaway prototype; return hooks come next |
| Nobody finds it | A new site has no audience | Share links and image cards in the MVP; a search-friendly page per state next |
| State-level industry links aren't free | BEA's tables are national; regional multipliers (RIMS II) cost $520 per region | Use real state industry sizes with national links, labeled "typical US pattern" |
| FRED can't feed the database | Its terms prohibit storing or caching its content | Pull from BEA, BLS, Census and Treasury directly |
| "Why" isn't in the data | The model would fill gaps from memory | A curated event and concept library, shown separately |
| An open chat box is an open bill | Anyone can run up model costs | Caching, per-visitor limits, a spending cap |
| Too many audiences | Kids and investors want different things | One plain voice for everyone; kid features later |

## Roadmap

0. **Prototype:** Home and Map, pull-a-thread, the guide on checked queries, real state data. Test it with five people.
1. **MVP:** polish, share cards, a data refresh job, analytics, works on a phone, one guided tour ("Follow your grocery money").
2. **Reasons to come back:** the insight feed, daily puzzle, release-day cards, timeline scrubber, and a page per state.
3. **Flows between places:** animated arcs for freight, migration and federal money.
4. **Go local and personal:** counties and cities, building permits, accounts, saved notebooks, badges, classroom mode.
5. **The world:** country comparisons, trade between countries, a globe, plus policy sliders only if they can be done honestly.

**Markets (idea, later):** tie in companies and stocks through industries and places. Public companies sit on industry nodes and states. Pull-a-thread lists exposed companies. Compare each industry's share of GDP with its share of the stock market. Company facts are free from SEC filings; price data needs a provider. This is educational only: no buy or sell signals.

## Stack

- **Prototype:** Next.js, TypeScript and Tailwind, data as JSON files in the repo, and the Anthropic API for the guide. No other services.
- **Later:** the same stack as Fork-It (Supabase Postgres, Drizzle, Clerk, Vercel), added only when accounts or saved data need it.

## Competition

| Product | Good at | Missing |
| --- | --- | --- |
| Data USA | Deep profiles for every US place | Static pages, no flows or chat |
| OEC / Harvard Atlas of Economic Complexity | Global trade visuals | Hard for beginners; little inside the US |
| FRED | Every series, great charts | Built for analysts |
| StatMuse | Plain-English answers, rankings | Sports only, not generative |
| Trading Economics, Oxford Economics | Huge datasets with AI access | Paid, for professionals |

Our edge: the economy as a system you can watch, poke and ask about, at your level.

## Open questions

- [ ] **Name.** "Econ Atlas" is a working name and too close to Harvard's Atlas. Candidates: Worldworks, Threadline, Mainspring. Not US-specific.
- [ ] **Business model:** free, a paid classroom plan, or sponsorship?
- [ ] **Kid accounts later**, which bring child-privacy rules (COPPA)?
- [ ] **First guided tour topic.**
