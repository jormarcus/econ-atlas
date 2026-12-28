# Where Econ Atlas could earn a second question

Discovery notes · 2026-12-27 · Product comparisons and a proposed test

**The most promising visitor recognizes a place or a headline and doesn't yet know what to ask.** The first useful service is to pose a question worth answering. The second is to let that person change one thing about the answer and see what still holds. A visitor who already knows the exact series and date will often be better served by a direct link.

The [original vision](../product/vision.md) underestimates the free alternatives. Even the combination of plain English, conversational follow-ups and sourced government data is available through the [USAFacts Claude connector](https://usafacts.org/claude-connector/). A capable assistant can also draw charts. The case for a dedicated site rests on whether editorial choices, immediately available comparisons and continuity across views make it easier to discover and check an idea without writing a good prompt. That is a hypothesis about users, not a claim of exclusive functionality.

## What to inspect

These are observations from public pages and first-party descriptions, with design judgments in the last column. Embedded tools and the connector were not tested end to end.

| Reference | What it already does well | Implication for Econ Atlas |
| --- | --- | --- |
| [USAFacts · Michigan GDP](https://usafacts.org/answers/what-is-the-gross-domestic-product-gdp/state/michigan/) | A question leads to a dated answer, a short definition, change, a chart with a takeaway and an industry breakdown. | Treat this as the minimum quality of a static answer. Give each shared link a useful first sentence without needing a tour. |
| [Data USA · Michigan](https://datausa.io/profile/geo/michigan) | The profile pairs top figures with annual changes and puts “Add Comparison” next to the place. | Keep the comparison action near the state. When a visitor changes places, preserve the question instead of taking them to the top of a long new profile. |
| [Our World in Data · GDP per capita](https://ourworldindata.org/grapher/gdp-per-capita-worldbank) | The chart has a permanent home with plain definitions, adjustments, sources and processing history. | Keep any qualifier that changes the answer in the visible caption. Put reproducible calculations one step deeper. |
| [FRED · Michigan unemployment](https://fred.stlouisfed.org/series/MIUR) and [Trading Economics · US indicators](https://tradingeconomics.com/united-states/indicators) | FRED distinguishes observation period, adjustment, frequency and update date. Trading Economics makes latest and previous readings easy to scan across series. | Borrow the dates and side-by-side comparison. Choose a meaningful comparison interval per question. A long list of unrelated last readings leaves the reader to decide what matters. |
| [Harvard Atlas · Madagascar's paths](https://atlas.hks.harvard.edu/countries/450/paths) | A country story introduces related products through familiar examples before asking people to interpret a network. | Start with a real factory or product. Name what a connection means. Two products often exported together do not establish a supplier relationship. |
| [Observatory of Economic Complexity · US Tradle](https://prod.oec.world/tradle-subnat/us/) | A state's export mix becomes a visual clue with feedback after a guess. | The daily state puzzle in the vision has a close precedent. Borrow the pleasure of recognizing a place, with optional guesses and an immediate explanation. |
| [BLS · industry concentration](https://www.bls.gov/cew/about-data/location-quotients-explained.htm) | BLS already offers maps and a national benchmark for local industry shares. | A new map of the same ratio has little standalone value. Show how the answer changes when the question changes from total jobs to share of jobs. |
| [USAspending · award data sources](https://www.usaspending.gov/data/data-sources-download.pdf#page=8) and [Clean Investment Monitor · US facility data](https://www.cleaninvestmentmonitor.org/) | Treasury separates financial records, recipient locations and places of performance. The Monitor tracks facilities and distinguishes investment still in the pipeline. | Link out for breadth. Use a short, dated trail of evidence to answer whether a specific site reached a physical milestone. Neither an award nor a financing announcement proves operation. |

## Test the link between a headline and a place

**“Did that battery plant in Kokomo ever start making batteries?”** In [May 2022, Stellantis and Samsung SDI targeted a 2025 start](https://www.stellantis.com/en/news/press-releases/2022/may/stellantis-and-samsung-announce-battery-plant-in-kokomo). [Stellantis later reported that the first Kokomo plant began production at the end of 2024](https://www.stellantis.com/content/dam/stellantis-corporate/sustainability/esg-disclosures/Stellantis-Expanded-Sustainability-Statement-2024.pdf#page=39). A two-event timeline can answer the historical question. Attribute the report to the company. Current operations, full capacity, spending and jobs delivered each require separate evidence. The [DOE assessment](https://www.energy.gov/nepa/doeea-2263-starplus-energy-llc-battery-plant-kokomo) concerns financing review and helps explain why records for the broader site can be misleading.

**“How big a part of working life was manufacturing in Indiana when the plant was announced?”** Zoom out from the city to the state and label the year explicitly. [The BLS comparison for 2022](https://www.bls.gov/opub/ted/2023/a-look-at-manufacturing-jobs-on-national-manufacturing-day.htm) shows California had more manufacturing jobs, while manufacturing made up a larger share of Indiana's private-sector jobs. The announcement year gives this historical snapshot a purpose. It says nothing about the plant's effect, an individual's hiring chances or Kokomo's own employment mix.

**“What about my state?”** Keep Indiana pinned and replace California. Keep the first result legible while switching measures. Allow a tie or a state that leads on both measures. A comparison that only works when an editor picks a dramatic reversal will disappoint the first person who goes off script.

## What would change the recommendation?

The project has a natural reason to care, but readers might leave as soon as the mystery is solved. The jobs comparison can travel to every state, but learning that a large state has more jobs may feel obvious. The learning review also challenged an initial idea to require a prediction. Show the answer immediately and reserve guessing for people who volunteer to try another pair.

Use the same evidence, typography and two follow-ups in a short static answer and a linked, changeable comparison. Alternate which one people encounter first. Separately try the Kokomo question as the entry point, holding the subsequent comparison fixed. Watch what people do before asking them to do anything. Afterward, ask them to explain a fresh pair of states and what the project evidence proves.

- If readers learn equally well from the static answer and rarely change place, publish a small illustrated story first. There is little case yet for an elaborate map.
- If people change places spontaneously but confuse counts and shares, keep both results side by side and simplify the labels before adding depth or motion.
- If people mainly seek other project outcomes, test the research burden of maintaining a handful of cases, including a stalled one, before promising national coverage. A curated selection cannot establish which state attracts the most investment.
- If the same unsupported follow-up recurs, investigate the missing evidence first. Only add conversational navigation once there are useful destinations people struggle to reach.

A small qualitative test can expose confusion and suggest the next mock. It cannot establish demand or a reliable preference ranking.
