# Plan 003 · From a headline to a place

- **Status:** Superseded by [004](../archive/004_state-comparison.plan.md) on 2026-12-28
- **Created:** 2026-12-28 · **Updated:** 2026-12-28
- **Supersedes:** None. Retained as research.
- **Context:** [Vision](../../product/vision.md) · [001](../archive/001_prototype.plan.md) · [Design history](../../design/README.md) · [Prototype PR](https://github.com/jormarcus/econ-atlas/pull/1)

## Changelog

- 2026-12-28 · Archived on approval of Plan 004.
- 2026-12-27 · v1 · Proposed a linked project and state story, a mock sequence and evidence needed before implementation.

## The bet

**Let someone start with something they recognize, find out what happened, then see how their own state fits in.** Give them one idea they can use the next time they encounter a headline. An occasional visit that does that is a success.

My first story would be **“Did that battery plant in Indiana ever start making batteries?”** It's tangible, answerable and quietly optimistic. It opens a much better second question than “select another layer.” How much of Indiana's working life is actually in manufacturing? The visitor can now change the place and the comparison themselves.

A dedicated atlas is worth the effort only if that second question feels easier and more rewarding here than in a good article or an assistant. [USAFacts already offers sourced data inside Claude](https://usafacts.org/claude-connector/), [Data USA already compares places](https://datausa.io/profile/geo/indiana) and [BLS already maps industrial concentration](https://www.bls.gov/cew/about-data/location-quotients-explained.htm). The free competition is stronger than the original vision suggests. A beautiful globe might win a first glance. A polished explanation people can change without composing a prompt could earn the rest of their visit.

The risk is editorial. Each well-sourced project takes work to maintain. A map covered in markers invites an inference of complete coverage. **Publish selected stories with an explicit selection policy. Give every state a comparable question, without promising every state a reporting desk.** If readers prefer just the stories, a small illustrated publication is a perfectly good outcome for a personal project.

## What the research changed

| Investigation | Recommendation after critique |
| --- | --- |
| [Products and competitors](../../research/product-landscape.md) | A scale-versus-share reversal makes a good interaction. “A bigger state has more jobs” is a weak opening. Give the comparison a human reason to exist. |
| [Interactive learning and AI](../../research/learning.md) | An optional guess can be fun once someone is curious. Give the first answer freely and test what people can explain later without a guide. |
| [Visual journalism](../../research/visual-stories.md) | Borrow StatMuse's sentence and named links, a directly labeled reference from election graphics and The Pudding's one-step reveal. Keep the first answer visible through the change. |
| [Maps and physical materials](../../research/maps.md) | The most useful zoom may be from a factory to its state. Hold the camera still when switching units. Spend depth on a place or structure before assigning height to every value. |
| [Economic stories and data](../../research/economic-content.md) | The attractive manufacturing story needs a new source. The prototype can already rehearse the interaction with payrolls. A project's schedule can change more than once. Keep prior targets. |

The product and education reviews initially favored a prediction and a change of denominator. The data review challenged both a history slider and the implied connection to a plant. The compromise is a dated snapshot from the **announcement year**, with a visible change of scope. No prediction gate. The map has to help people notice that scope change. Test whether they actually do.

## Walk through the first visit

Proposed copy below refers to historical publications. It isn't a current-status report. Before any mock uses economic figures, put the verified observations and project evidence in dated local data files, with source notices and retrieval dates. No sample numbers from the old HTML mocks.

**On arrival.** A daylight US map already has Indiana in focus, with one labeled point at Kokomo. Beside it, the question and answer fit on a phone without opening a panel.

> **Did the Kokomo battery plant start production?**
> Yes. Stellantis says its first Kokomo plant began production at the end of 2024. When the partners announced it, they were aiming for early 2025.

Put [the announcement](https://www.stellantis.com/en/news/press-releases/2022/may/stellantis-and-samsung-announce-battery-plant-in-kokomo) and [company report, p. 39](https://www.stellantis.com/content/dam/stellantis-corporate/sustainability/esg-disclosures/Stellantis-Expanded-Sustainability-Statement-2024.pdf#page=39) beside the respective events. A compact **What did they promise?** reveals the dates, scope and evidence gaps. Starting production doesn't establish sustained output, current operation, hiring or final cost. Leave those visibly unresolved. No looping fly-in, geolocation prompt or empty text field.

**First voluntary move.** Offer **How common are factory jobs in Indiana?** The point gives way to the state outline. A short caption marks the jump in both time and geography. “Across Indiana in 2022, the year the plant was announced.” Concretely, this is a look *back* at the state before production. It cannot measure the plant's effect.

**The surprise.** In the [BLS annual snapshot](https://www.bls.gov/opub/ted/2023/a-look-at-manufacturing-jobs-on-national-manufacturing-day.htm), manufacturing accounted for **19.8% of private jobs in Indiana**, compared with **9.9% nationally**. Show a directly labeled US tick. Add California at **8.7%**. The reader can see roughly one in five versus fewer than one in ten. Why California? It has many more factory jobs in total. Say that next to **Show number of jobs**.

**One change.** The same two rows now read Indiana **541,112** and California **1,335,789**. Keep their order, replace the axis, remove the US percentage tick and retain the previous conclusion in words. Tap **Out of every 100 private jobs** to reverse it. On demand, show the arithmetic for one row with a strip of 100 marks and the exact percentage beside the rounded illustration. Never imply that jobs equal residents, vacancies or paychecks. See the [source table and exclusions](../../research/economic-content.md).

**Make it theirs.** A visitor can replace California with any available state. No forced reversal. When both answers point the same way, say so. If coverage is missing, keep the selection, name the gap and offer a supported comparison. From here, offer **What do Indiana factories make?** or **What else actually opened?** End on a useful answer even if they never touch either.

**Further exploration.** A longer visit can follow a subindustry, inspect the evidence, try another state, open a different project's timeline and return to the same comparison. Each step earns its own place. Skip badges, daily obligations and an endless feed.

## Other routes through the same atlas

| Arrival | What they see and do | Honest stopping point |
| --- | --- | --- |
| “I'm from Wisconsin.” | **Find a state** works from the first frame. Wisconsin opens against the US for the same year. Change the peer to Texas, switch count/share, inspect the denominator. A direct state link opens this comparison without the Kokomo introduction. | A large employment share describes specialization. It doesn't establish high pay, productivity or a good chance of being hired. A state with no project story still has a complete answer. |
| “I heard the light rail was late.” | A direct link opens [Lynnwood](../../research/economic-content.md#did-the-train-they-promised-ever-open). Trace the four stops. Reveal the 2016 projection for 2023, the 2019 target for 2024 and the August 2024 opening. Ask which target the headline used. Compare East Link's partial opening with its later crossing into Seattle. | A rider can celebrate service and recognize slippage. No verdict on final cost or causes from schedules alone. |
| “Rent went up. Are renters worse off?” | A later [housing story](https://www.census.gov/library/stories/2024/09/acs-rent-burden.html) pairs New Mexico with Florida. Compare inflation-adjusted rent changes with the change in rent's share of household income. Show uncertainty before interpreting differences. | Residents in successive surveys can differ. To examine building, label permits as authorizations. Supply, incomes and interest rates are candidate explanations requiring separate evidence. |
| “How is the country doing?” | Offer a short choice in everyday language. Are there more jobs? Is output growing? Is rent taking more of people's income? In the first edition, link only to covered questions and show the national comparison explicitly. | Resist an overall score. Show dates, distribution and what a national average misses. A historical story cannot answer “right now.” |

## Information architecture that can survive a redesign

One surface, three ways in. **Explore** opens one selected question and a short index grouped by plain questions. **Find a state** changes the subject of a comparison. **Follow a project** opens a dated record linked to its state. These are destinations with direct links and real Back behavior. They needn't become three permanent navigation tabs. Put methodology and detailed tables one step below each answer. Keep project evidence next to the claim.

The durable unit is a question, its evidence and the changes a reader can make. Each view remembers places and their order, measure, comparison basis, period, source edition and selected event. A link reopens that exact answer or explains why it is unavailable. A newer edition is an explicit choice. Geography, bars, words, accessible table and future assistant all read the same result. An old link must never silently acquire a new headline.

| Keep stable | Leave cheap to change |
| --- | --- |
| Place identifiers, geography level, units, denominator, comparison period, revision, missingness, source, uncertainty and scope of claims | Globe crop, flat projection, frosted relief, paper color, light direction, typography, location of controls |
| A named project and segment, dated claims and evidence, target history, actual events, attribution, unknowns and last review | Whether a project is represented by a pin, a small model, a line drawing or a route |
| An immediate answer, a reversible comparison, meaningful Back, state search and full non-map access | Whether the first frame leads with a project or a comparison, how many cards float, camera motion, library and renderer |

## What to mock next, in order

These are experiments to discuss before drawing screens. Each should change one thing at a time.

1. **A short, clickable story on paper or in a design tool.** Deliver the Kokomo opening, evidence reveal, Indiana share, switch to counts and replacement of California with a third state. Include Back and a missing-value case. Use actual copy and one useful locator. Lay it out at phone and laptop widths. Compare against a strong static version with both measures and the same sources. If people get the whole value from the static answer, improve the reason to explore or publish the simpler form.
2. **Test the entry point with the same material.** Start some readers on “Where are factory jobs a bigger part of working life?” and let them reach Kokomo in reverse. Keep content, map and polish constant. Watch whether they cross between the two and understand the change in scope. If they only care about the project, give projects their own direct path. Don't manufacture a causal bridge.
3. **Make the winning moment beautiful.** Use the same frame, copy and device for a flat editorial map and a fitted, satin relief. Try the shallow frosted edge on the selected state and a miniature of the actual object. Review [the annotated reference board](../../research/maps.md) before rendering. Add an optional motion study only for the site-to-state change. If depth attracts attention but obscures the comparison, keep it for the opening illustration. A globe entrance comes last, if at all.
4. **Break the pattern.** Make the Lynnwood timeline and an unremarkable state comparison. Try a disputed or unavailable field. Replace the state with a small one, then Alaska, Hawaii and DC. Test a narrow screen, large text, keyboard, reduced motion and no graphics acceleration. If these require a different product, revisit the structure before writing application code.

## How we'll know what to keep

Recruit five people for the first pass, including a non-economist, a younger reader with a parent and someone familiar with one place. Show the opening briefly, hide it and ask “What happened? Where? How do you know?” Give an unprompted minute next. Record the first action, the question they ask aloud and any incorrect inference. Only then ask for their state. Finish with an unseen pair such as Wisconsin and Texas and ask which place has more jobs and which has the larger share. Ask what the plant evidence proves.

Use a fresh group or counterbalance different stories for the static comparison. Don't count a taught repeat as independent discovery. Proposed signals for revision, not statistical proof: aim for four of five able to retell the dated claim and explain the unseen comparison, and three exploring a second place or question unprompted. Any repeated confusion about causality, jobs versus GDP, scope or status blocks that wording. If the static answer does as well, keep the simplest version. If the flat plate is clearer, it wins quantitative views. Also ask what they would tell a friend and what felt worth looking at. Time spent alone rewards confusion.

## From mock to a first public-quality edition

| Phase | Deliverable and gate |
| --- | --- |
| Now | Discuss the research, editorial commitment and mock brief. Preserve 002 and PR #1. No renderer, live guide, new account or production implementation. |
| After agreement to explore | Verify the historical evidence files. Run the mock sequence. If obtaining manufacturing data is the bottleneck, rehearse the control using [the existing jobs snapshot](../../research/prototype.md). This only tests comprehension. |
| After a build plan is approved | One manufacturing snapshot with a US baseline, all states and DC checked for availability, state substitution, two measures, two researched project records, direct links, sources and an equivalent accessible list. Kokomo connects to the comparison. Lynnwood tests a different shape of evidence. Explicitly frame the collection as historical. Test calculation fixtures, links, focus, mobile performance and comprehension before widening scope. |
| Earn breadth | Add total payroll changes over two named periods. Test transfer with [wind generation](../../research/economic-content.md#two-ways-to-test-whether-the-idea-travels), then housing burden. Before adding more projects, have a second person reproduce each conclusion and time a refresh. If regular checks are impractical, publish dated retrospectives only. |
| Later, on evidence | Add a question interpreter if people struggle to express comparisons. Consider a state permits view before towns, then an industry simulation if people ask about propagation. Defer accounts, live power, international navigation and an unrestricted time slider. |

## AI, editorial judgment and models

Use the first tests to collect real follow-ups. Let a facilitator demonstrate how a request would change the view, with the tester's knowledge. A button is enough for “show my state.” Language earns its place for “keep Indiana, replace California with my state and tell me why the answer flipped.” Show the interpreted change and Undo. Clarify ambiguous places or measures. Unsupported questions get an explicit gap and the nearest useful source.

After refresh, code can surface a change in ordering, divergence from the national pattern or a revised project target. Reject suppressed cells, mismatched populations, small unstable gaps and revision artifacts. Let AI draft a question from the verified evidence. A human selects and checks the story. Keep the previous dated feature if nothing stands out. [Screening and source cadence](../../research/economic-content.md#discover-leads-without-automating-judgment).

Use checked calculations and sentence templates for facts, including direction, ties and units. Label **Observed**, **Moved together**, **Possible explanation** and **What if** distinctly. A guide may surface a sourced mechanism and an alternative, show the arithmetic or navigate. It cannot infer local jobs created from a plant opening. Claims about remedies need separate research on effects, costs, tradeoffs and applicability. A scenario needs a named model, baseline, tested assumptions and reset. National input-output estimates don't predict local layoffs. [Learning research and adversarial examples](../../research/learning.md).

## Disposition of Plan 002

| Keep | Change | Remove from the first delivery |
| --- | --- | --- |
| US scope, prominence of place, beautiful craft, phone parity, reduced motion, flat fallback, dates and checked queries | Test the question before selecting a look. Start at an interesting place and let the visitor choose theirs. Show two precise rows before a full ranking. | Mandatory globe arrival, automatic location, simultaneous layer rail, rankings and “Today's moves” |
| Project accountability, achievements, direct evidence, no double counting, attribution and no electoral framing | Start with two documented histories. Track each target and segment. Mark stale evidence, keep dated history, withhold unverified current claims. Select for source quality, public relevance, regional and sector variety and differing outcomes. Publish coverage gaps. | Dollar-scaled beacons, “Finished/Stuck” verdicts, arbitrary project count and automatic award-to-project conversion |
| A stable quantitative scale across comparable dates and explicit domains | Use area for location, bars for totals and optional color for rates. Test relief as material. Choose lightness direction for the actual background. | Uncapped height, universal “lighter means more,” locked fonts, colors or Three.js dependency |
| Refresh scripts, notices, source review, tested math and model limits | Audit [prototype gaps](../../research/prototype.md) before deciding how to integrate PR #1. Recheck permissions and notices per new source. | Merge as a prerequisite for discovery, Watch alarms, twins with partial coverage, a guide as a release gate and hourly data for its own sake |

**The discussion I would have first:** Is a hand-researched story about a real thing worth maintaining as the invitation into each topic? My vote is yes for the first pair. If the part you want to spend weekends building is the explorable state model, lead with the comparison and keep projects as occasional illustrated detours. That choice changes the editorial workload much more than the choice of globe or relief.
