# Plan 004 · Compare life across states

- **Status:** Superseded by [005](../active/005_us-overview.plan.md) for product direction. Existing comparisons remain supported.
- **Created:** 2026-12-27 · **Updated:** 2026-12-28
- **Supersedes:** Replaces [002](../archive/002_3d-atlas.plan.md) as the build plan and closes [003](../archive/003_discovery.plan.md) as research.
- **Context:** [Desktop](../../design/screenshots/compare/Compare.png) · [Phone](../../design/screenshots/compare/CompareMobile.png) · [Decision record](../../product/decisions.md) · [Product research](../../research/product-landscape.md) · [Economic evidence](../../research/economic-content.md)

## Changelog

- 2026-12-28 · v5 · Archived the comparison opening after Jordan chose the US overview.

- 2026-12-28 · v4 · Made `2026-12-r2` the default edition at Jordan's direction, for newer Census and labor data. Links dated `2026-12` keep the original values. Review by 2027-01-25.

- 2026-12-28 · v3 · Clarified that reader studies and physical-phone testing are optional. Keep technical verification and release review.

- 2026-12-28 · v2 · Approved for implementation with the original frosted map.

- 2026-12-27 · v1 · Chose a state comparison as the opening, defined the first editorial edition and set a process for revising it from search evidence.

## Product decision

**Open on a comparison someone can explain to a friend. Make either state replaceable in one move.** A visitor should leave knowing something distinctive about a place, how it is changing and what the evidence can actually support. A useful visit may last a minute.

The first question is **“How much more does rent cost, and does it take more of people's income?”** Washington and Indiana give us a memorable contrast, a way to explain the difference between price and burden, and two real initiatives. Start here for everyone. No location permission, inferred home state, random rotation or daily feed.

As product owner, I own the default pair, question order, selection of initiatives, coverage gaps, quality checks and subsequent editorial decisions. Keep the first edition stable while testing. Record changes to defaults in this plan's changelog with evidence, intended benefit and a review date. Jordan reviews plan changes before implementation.

## First edition

Keep the mock's fitted relief map, two named selectors, one reading panel and one item beneath the map per selected state. Use blue and teal consistently for the two places. Quiet the other states until color encodes a labeled measure. A bright orange state without a legend invites a false inference. Keep the same reading order on phones, with the answer visible before scrolling through the table. Every action works without the map.

| Entry | First thing the visitor sees | Next useful action |
| --- | --- | --- |
| Home / Compare | Washington ↔ Indiana, Overview, monthly rent selected. One sentence gives the estimated monthly gap and names the higher state. The next gives each state's median share of income spent on rent. Show the common year. | Change either selector. A map tap replaces the right state. Swap preserves the measure. Reset restores this exact opening. |
| State profile, e.g. Indiana | Indiana alongside the US using the same panel. Lead with median household income and regional prices. Below the table, one distinctive industry, one year-over-year change in payroll jobs and a selected initiative when available. | Choose another state instead of the US. Preserve the selected question. Offer “How common are manufacturing jobs?” from Indiana's industry detail. |
| Topic or metric link | Open the selected row and its comparison immediately. For a topic without places, use the default pair. Retain explicit places on all internal links. | Show the definition, a sortable national table with both states marked, then one related question. Choosing a peer from the table preserves the measure. |
| Initiative link | Open a named, dated milestone beside its state, with the earlier promise and a source beside each event. A direct visit offers the state profile. | Return to the exact originating comparison, or open the next milestone. |
| Search | A compact “Find a state, topic or project” control. Before typing, suggest “Indiana”, “Rent as a share of income” and “Lynnwood Link”. | Selecting a state alone opens its profile. “Ohio vs Michigan rent” opens that pair and measure. “Spending” offers consumer or school spending. State selectors only replace their own place. |

These are linkable views of one atlas. Browser Back restores the prior pair, topic, row, edition and open detail. Shared links retain the source edition. If unavailable, explain the gap before offering the latest edition. Use a national estimate from the source for the US. Never average state medians.

### What earns a row

The selected row drives the headline, supporting comparison and source note. Changing states keeps that row. Entering a tab fresh selects its lead. Keep the first table short enough to compare at a glance.

| Tab | Lead question | Rows in order |
| --- | --- | --- |
| Overview | How different are rents? | Household income, local price level, **monthly rent**, rent share of income, owner-occupied home value, annual property tax, public school spending per pupil, consumer spending per person. |
| Housing | How much income goes to rent? | **Rent share**, monthly gross rent, household income, home value, annual property tax, homeownership. Offer the cost of living index as context. |
| Spending | How much is spent per resident? | **Annual consumption per person**, food at home, housing and utilities, health care, transport services, gasoline and fuels, clothing and footwear, recreation services. Explain that others may pay on a resident's behalf. |
| Education | What do public schools spend per pupil? | **Current K–12 spending per pupil**, instruction, support services, share of adults 25+ with a bachelor's degree or higher. Separate school finances from adult attainment. Put poverty in profile context. Neither is a school quality grade. |
| Trends | Where are payrolls growing? | **Payroll job change over 12 months**, jobs added or lost, unemployment rate change in percentage points, annual spending change per person and its category breakdown. Show periods on each row. Draw negative values left of zero. |

Build the profile's industry observation from a common annual snapshot of private jobs. Compare broad industry shares against the US. Among publishable industries accounting for at least 5% of state private jobs, choose the largest positive percentage-point gap, with industry code as a stable tie-breaker. If none qualify, describe the largest covered sector and disclose missing coverage. Show the count too. This describes specialization, without assigning a quality score. For the trend, show the latest comparable 12-month change against the US even when unremarkable. Never select the time window for drama.

### What’s changing on the ground

Lead with **Lynnwood Link** in Washington and **the first Kokomo battery plant** in Indiana. Use the [dated claims and source trail](../archive/003_discovery.plan.md#walk-through-the-first-visit) and [Lynnwood schedule history](../../research/economic-content.md#did-the-train-they-promised-ever-open). Show the opening of passenger service versus successive targets, and separately the manufacturer's report of production starting. Neither establishes final cost, sustained output or jobs created.

Select subsequent initiatives for clear local relevance, a consequential public or private commitment and a checkable milestone. Seek a delayed or scaled-back case next. Cover transport, housing, energy and industry across regions. Record scope, sponsor, original and revised targets, actual event, funding versus spending, unknowns, links, last review and next expected update. Check open cases monthly and at milestones. Check closed historical cases on each quarterly editorial review. When overdue, show the last verified event and date without implying current status.

If a state has no reviewed initiative, use a labeled **State trend** in that slot on Compare. On the profile, keep the existing trend and omit the initiative slot. Never imply nothing is being built. A curated set cannot support project-count rankings. No unsourced picture, generic stand-in project or statement that a particular project caused a statewide change.

## Publication rules

- Reproduce each displayed value from a dated local source file. Treat every mock number as pending verification. Use the latest common published period per row and show the year, fiscal year or months. Hold a row back if definitions or periods conflict. Preserve revisions.
- For housing use comparable ACS one-year estimates. [B25071](https://api.census.gov/data/2024/acs/acs1/groups/B25071.html) supplies the median rent share directly. Include tenant-paid utilities in gross rent. Property tax is a homeowner payment, distinct from a tax rate. Check [sampling uncertainty](https://www.census.gov/help/topics/faq.do-i-need-to-consider-the-margins-of-error-when-comparing-american-community-survey-acs-estimates.html) before claiming a difference. If a comparison is inconclusive, show estimates and say so. Avoid declaring a tie from insufficient evidence.
- [BEA regional prices](https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area) compare places in one year. [Consumption](https://www.bea.gov/data/consumer-spending/state) changes in current dollars include price changes. [School finances](https://www.census.gov/programs-surveys/school-finances.html) use a fiscal year. Use [BLS payrolls](https://www.bls.gov/sae/) for jobs and [LAUS](https://www.bls.gov/lau/) for residents' unemployment. Refresh labor data monthly and annual sources on release.
- Keep the 50 states and DC accessible by name. Sort reported estimates, show ties and uncertainty, separate unavailable values and exclude the US reference from ranks. For a missing comparison, retain both places, explain which value is absent and offer the closest supported row. No overall winner, automated causal claims or “best place to live” verdict.

## Use searches to improve the next edition

Begin with a local dictionary of places, aliases, metrics, project names and broader topics including unsupported needs such as childcare, insurance and wages. Match only after submission or selection. An unmatched phrase stays on the device. Offer broad topic buttons on no results so readers can voluntarily classify a gap. Do not guess a request from one ambiguous word.

**No server collection in the mock.** The [search experiment](../../design/screenshots/compare/search.png) uses up to 30 recent measure selections from the past 30 days in the browser. Clear history restores defaults. This tests local suggestions separately from shared reporting. Before enabling optional aggregate measurement, require an explicit opt-in, a short explanation and an off switch. Browsing and search work identically without it. No new analytics service. Use only these counter increments, with fixed enumerated values validated before sending.

| Counter | Increment once when | Allowed breakdown |
| --- | --- | --- |
| search_submitted | A nonempty search is committed. Suggestions shown before typing are excluded. | Broad topic or unknown × matched, ambiguous, unsupported or unknown |
| result_opened | The first result of a matched submission successfully opens within 60 seconds. Resolve an ambiguous choice as a new matched submission. | Broad topic × profile, comparison, metric or initiative |
| search_retried | A new search replaces the preceding one within 60 seconds before any result opens. | Previous broad topic |
| gap_selected | A visitor chooses a missing topic after no results. | Chosen broad topic |
| answer_feedback | A reader voluntarily answers “Did this answer your question?” once for the opened result. | Broad topic × yes or no |

Keep attribution in page memory only. Discard it on navigation away or timeout. Send coarse counts only. No query text, hashes, keystrokes, exact times, place pairs, visitor or session identifiers, IP storage, cookies for tracking, URLs, referrers or cross-event joins. Keep free text out of URLs, server logs, error reports and third-party calls. Disable collection if those exclusions cannot be enforced. Retain weekly totals for 12 weeks, then delete. Suppress reported cells below 10 and any totals that would reveal them. These are opt-in searches, never a count of people or a representative poll.

**Every four weeks, make one decision.** Use completed weeks and compare like periods. First fix factual errors regardless of traffic. For topics with at least 30 submitted searches and sufficient reportable cells, use these provisional triggers.

1. If at least one in four submissions is unsupported, check whether the answer exists under a different label. For “cost of living”, try an alias to regional prices with a clear definition. For missing childcare costs, research coverage before adding a row.
2. If fewer than half of matched searches lead to an opened result, test clearer result labels and ordering before collecting more data. Look at retries and voluntary feedback for context. A quick retry can also be a new question.
3. If a supported topic repeatedly draws searches despite being buried, test promoting one existing row or follow-up. Preserve core coverage for small states. Search popularity cannot decide truth, project status or the entire front page.

Record the hypothesis, denominator, change and reversal condition. Recheck after four comparable weeks. Keep the change only if the intended measure improves and readers still explain the answer correctly. Treat before-and-after counts as clues. When traffic is sparse, hold defaults. Optional observed tasks can inform decisions without relaxing privacy thresholds. Never auto-publish based on search volume.

## Delivery order and exit tests

1. **Review the chosen mock.** Test Washington–Indiana, a reader's own state, two neighboring small states, DC, a near tie and missing data on phone and desktop. Verify that both measures are labeled and a state can be replaced without the map. Reader studies and physical-phone checks are optional. Test keyboard navigation and large text.
2. **First usable edition.** Verify the Overview and Housing rows for every available place, state versus US, basic payroll trends, the two initiatives, local search and restorable links. Hide incomplete tabs. Check that swaps reverse the named comparison correctly and preserve the question. Check displayed arithmetic against source rows, including zero, declines and revisions.
3. **Complete the mock's breadth.** Add Spending, Education, expanded Trends and the industry observation. Test whether readers distinguish prices from inflation, spending from personal bills and a dated milestone from a current status. Review one additional initiative and time the upkeep before expanding.
4. **Improve from evidence.** Verify with synthetic searches that retries count once, unsupported topics stay distinct from ambiguous ones, opt-out sends nothing, arbitrary personal text never leaves the browser and small counts remain hidden. Start the review cycle only after passing those checks. Keep broad AI chat, forecasting, globe transitions and a nationwide project inventory outside this release.
