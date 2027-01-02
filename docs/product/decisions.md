# Econ Atlas product decisions

The [product owner](../../.codex/agents/product_owner.toml) owns the roadmap, page content, discovery, quality checks and decisions to keep, change or retire features. This record carries decisions between sessions. Read the [plan index](../plans/README.md) for implementation status.

## 2026-12-28 · Approved first build

Jordan approved Plan 004. The product owner accepts the first increment when the exact frosted map and desktop and phone composition open on Washington and Indiana rent and burden. Verify sources and arithmetic, state and US selection, swap, reset, rankings, housing, payroll trends, local search, both milestones, trend fallback and restorable links. Test keyboard, narrow screens, missing values and ties. Withhold unverified data and shared tracking.

## 2026-12-27 · Start with comparable state profiles

Jordan chose the [desktop](../design/screenshots/compare/Compare.png) and [phone](../design/screenshots/compare/CompareMobile.png) comparison direction for now. Preserve the frosted US map, a readable comparison and a useful answer before the visitor types. Household costs, public services and major initiatives belong alongside economic trends. A single state's payroll update was too narrow as a universal opening.

[Plan 004](../plans/archive/004_state-comparison.plan.md) is the owner's first product proposal. It takes precedence over the Plan 003 opening experiment for product exploration.

## 2026-12-27 · Learn from searches

**Decision.** Use search behavior to improve the relevance of suggestions and identify missing content. Keep explicit comparisons stable. Search volume cannot determine the figures, rankings or project status.

**Experiment.** The [local mock](../design/screenshots/compare/search.png) promotes measures chosen through search. It considers the latest 30 selections within 30 days, breaks ties by recency and lets visitors clear history. It stores measure IDs and times in the browser. There is no shared search report yet.

**Next review.** Test whether people can find a measure, understand its units and compare a second state. Check whether recent suggestions reduce the effort to repeat a comparison. Until aggregate evidence is available, keep the editorial defaults. Do not treat prototype test clicks as visitor demand.

## How to update this record

For each product review append a dated decision with the page, evidence period and coverage, proposed or shipped change, success measure, reversal condition and next review. If evidence is insufficient, record the gap and keep the default. Link the relevant plan or release. Keep raw searches and visitor identifiers out of the repo.

## 2026-12-28 · PR #4 review at 5d13f52

The owner holds acceptance. Keep the opening pair, artwork and layout. Code review found a zero-looking growth gap, a missed ACS interval overlap, searches that lose context and unavailable editions that silently reset. No visitor report exists. These failures justify corrections without changing defaults.

Before accepting, reproduce the common year and rent arithmetic, check all 52 places and exclude the US from ranks. Test touching intervals, ties, declines, named missing estimates and a usable alternative. Restore places, question, initiative, rankings and sources with links and Back. Offer the current edition explicitly. Distinguish ambiguous, unsupported and unknown searches. Remember only chosen measures locally, including US comparisons. Keep collection off.

Check the selectors, map, swap, reset, both project timelines and trend fallback with keyboard, narrow layouts and enlarged text. Require four of five readers to distinguish rent from its income share and replace a state unaided. Review by 2027-01-25 and every four comparable weeks thereafter using [Plan 004](../plans/archive/004_state-comparison.plan.md). Record coverage, denominator, hypothesis and outcome here. Reverse changes that impair comprehension or fail their intended measure. Hold defaults without evidence.

### Review outcome · 2026-12-28

The owner found no remaining code blocker for this correction pass. In local checks, the comparison rebuild matched the committed snapshot and all payroll endpoints matched the prototype extract. Browser tasks covered selectors, swap, reset, Back, unavailable editions, ranking order, sources, both milestones, keyboard search and trend fallback. Narrow-screen review exposed colliding pins for DC and Rhode Island. The raised label now has a leader and both names fit at 320 CSS pixels. All 51 label anchors hit their intended controls at 390 pixels. Full boundary accuracy remains unverified.

Reader outcomes are still unknown. Keep the first edition in review and the defaults unchanged. Next review follows the [delivery queue](../plans/README.md#delivery-queue--2026-12-28).

### Parallel delivery review · 2026-12-28

At `4bfe65d`, the owner prioritized publication checks, labor verification and map accessibility. Industry, poverty and California rail research can proceed independently. Keep the Washington–Indiana opening and collection off. No new visitor evidence is available. Follow the [task register](../plans/004-delivery.md) for acceptance. Hold unsupported figures and retain the dated edition if refresh checks fail. Review reader outcomes by 2027-01-25.

### 2026-12-28 · Second December candidate

At `e71a0b1` the owner approved `2026-12-r2` for evaluation. Keep Washington and Indiana rent and income share as the opening. Retain working `2026-12` links with their original values and sources. Verify 2025 ACS estimates, margins, changed degree codes and terms for 52 places, November labor endpoints and preliminary flags, industry suppression, poverty uncertainty, ranks, links, Back and failed refresh recovery. Hold unverified projects. Check Massachusetts, DC and RI with touch and enlarged text. Keep shared collection off.

### 2026-12-28 · Acceptance clarification

Jordan confirmed there are no observations and asked to keep the candidate in review. Reader sessions and physical-phone testing are optional. This supersedes the earlier reader threshold and physical-device gate. Do not count automated checks as human observations or infer demand. Technical acceptance requires reproducible sources, correct edition links and Back, keyboard and enlarged-text checks, targeted mobile browser tests, a build and independent review on a pinned revision. Keep the original default until the release decision. Hold unsupported rail claims separately. Keep shared collection off.

### 2026-12-28 · Candidate evidence and holds

Use the 2025 Census and November labor data on r2 links. Keep industry and poverty context on state versus US profiles. Dated inputs reproduced across all 52 places. The $686 monthly rent difference clears the conservative comparison check, while the two rent-share intervals overlap. Explain both on the opening. Retain the first edition for existing links and reverse any update that loses its evidence, mislabels an estimate or changes an explicit comparison.

The second California rail review confirmed a distinction between a civil contract milestone and planned service. Hold the story while direct local extracts are unavailable. The 2026-11-30 track start remains unverified. No shared search report exists. Keep defaults stable and revisit the [delivery register](../plans/004-delivery.md) at the next release review. See the [rail review](../research/california-rail.md) for the next evidence check.

### 2026-12-28 · r2 becomes the default

Jordan chose `2026-12-r2` as the default. The root, undated, malformed and unknown-edition links open it. Links dated `2026-12` keep their original values, sources and Reset behavior, and now carry an "Earlier December 2026 edition" label. The opening pair and question are unchanged.

**Evidence.** The r2 technical checks in the [delivery register](../plans/004-delivery.md) passed. There is still no visitor evidence. **Accept when** the root shows the $686 rent gap with the overlapping-share caution, `#2026-12/WA/IN/Overview/rent` still shows $720, and an unknown edition link to unemployment offers r2. **Reverse** if an r2 estimate loses its source or is mislabeled. **Next review** by 2027-01-25. Deployment, shared collection and the California rail story stay on hold.

### 2026-12-28 · Open on the United States

Jordan chose the country first, followed by individual states. Comparison stays available on request. This replaces the Washington–Indiana opening as a product priority. [Plan 005](../plans/active/005_us-overview.plan.md) is a draft awaiting implementation approval. The app still opens on rent.

The December r2 snapshot covers the US, all states and DC. No aggregate search report or reader observations exist. We expect readers to explain a national change and open their state without choosing a peer. Check every destination and dated comparison before acceptance. If observed, record successful unaided attempts out of all attempts for each task. Rework the lead if readers mistake jobs for people or miss the period. Block release on incorrect figures or broken links. Review by 2027-01-25, holding defaults if evidence is sparse.

### 2026-12-28 · Plan 005 approved for implementation

Jordan approved [Plan 005](../plans/active/005_us-overview.plan.md). Accept the first release when the national labor summary reproduces the dated inputs, map and list agree for all states and DC, each profile opens directly, and search, stories and dated comparisons pass the plan's navigation and accessibility checks. Retain the review date and reversal conditions above. No new reader or search evidence is available. Approval covers implementation only. Jordan retains merge and release decisions.

### 2026-12-29 · National indicators

Jordan approved merging the first release and starting Phase 2 of [Plan 005](../plans/active/005_us-overview.plan.md). The first release merged in [PR #12](https://github.com/jormarcus/econ-atlas/pull/12) after independent review and browser checks. The next US opening should explain how output, consumer prices and pay changed alongside jobs and unemployment. Keep the state map on payroll growth. No new reader or aggregate search evidence is available.

Accept when a reader can see each period, open the underlying agency evidence and distinguish real output growth from current-dollar size and pre-inflation pay from purchasing power. Verify same-quarter annual GDP growth, twelve-month national CPI-U and private payroll hourly earnings against dated releases. Preserve the original December edition and existing comparison links. Withhold unsupported figures and keep the verified opening if a release fails checks. Review unaided interpretation and source discovery by 2027-01-25, recording attempts and successes if available. Hold defaults without evidence.

### 2026-12-29 · State GDP and industry output

Jordan asked to merge Phase 2 and begin Phase 3 of [Plan 005](../plans/active/005_us-overview.plan.md). The national indicators merged in [PR #13](https://github.com/jormarcus/econ-atlas/pull/13). Phase 3 adds a dated GDP section to each current state profile. Keep labor as the profile opening and keep jobs and output in separately labeled sections. No reader or aggregate search evidence is available.

Use the [December 23 BEA release](https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd) and the [quarterly GDP download](https://apps.bea.gov/regional/zip/SQGDP.zip). The archive retrieved December 29 has SHA-256 `198f8cabbd1bf40ed0cf49176599797de7765f47167d02144230335498e91a24`. Preserve a dated extract and make the displayed figures reproducible offline.

- Show Q3 2026 GDP in current dollars at a seasonally adjusted annual rate using the all-industry total in SQGDP2. Calculate real growth from the SQGDP1 totals for Q3 2025 and Q3 2026. The year-over-year growth rate is separate from the release's annualized quarter-over-quarter rate.
- Rank the three largest disclosed industries using current-dollar value added over the SQGDP2 all-industry total for the same place and quarter. Use the 20 non-overlapping published sectors, including government. Keep withheld entries out of the ranking and name the coverage gap. The source has 879 numeric industry entries and 141 withheld entries for the 51 places.
- Verify all 50 states and DC, a negative growth example, missing industry values, labels, and source links. Indiana is a reference check at $581.3 billion, +2.0% real growth, and 25.0% manufacturing output share. DC is a withheld-data check with 14 of 20 sector values withheld and real GDP down 0.1% year over year.
- Check keyboard access, narrow layouts, doubled text, and profile navigation. Capture desktop and phone screenshots. Preserve the national overview, state labor and jobs data, earlier-edition links, and comparisons. Hold unsupported figures and revisit after reader evidence or the next BEA release.

Jordan selected the Local Mac for implementation and verification. The state GDP section uses the [dated BEA extract](../../data/state-gdp/README.md) and a direct link from GDP search results.

### 2026-12-29 · Expand initiative timelines

Jordan asked to merge Phase 3 and move on to Phase 4 of [Plan 005](../plans/active/005_us-overview.plan.md). State GDP merged in [PR #16](https://github.com/jormarcus/econ-atlas/pull/16). Start the initiative increment with three [documented cases](../research/phase-4-initiatives.md) covering production, a utility cost recovery decision and a revised construction schedule. Keep Lynnwood and Kokomo in the collection. No reader or search evidence is available.

Accept when each source supports its dated claim and the reader can open and return from the timeline on the national overview and relevant profile. Preserve the earlier edition and comparison links. Keep the cost scope visible and mark forecasts and company-reported milestones. Review Intel by January 29, 2027 and at new milestones. Review the delivered cases by March 29, 2027. Hold California rail until the evidence requirements in the plan are met.

### 2026-12-29 · Multiple initiatives per state

Jordan asked to continue building features. Extend the existing initiative collection with East Link, a second documented Washington case. The state profile should let readers distinguish the 2024 Eastside opening from the 2026 lake crossing. Assign each project its own link. Keep the existing Lynnwood and Kokomo link segments valid.

Accept when both Washington timelines are independently reachable from the US overview, state profile, search and comparisons involving Washington. Earlier editions retain their original collection. Check the source dates, reload and Back, keyboard focus, and mobile layout. Review the delivered East Link milestone by March 29, 2027.

### 2026-12-29 · State GDP growth history

Jordan asked to continue feature work after the initiative update. Add a seven-point real GDP history to each current state profile. Use Q3 2020 through Q3 2026 and compare each point with the same quarter one year earlier. Use the December 23 BEA vintage for the whole series so the latest point agrees with the profile headline.

Show one zero-centered scale across all states and DC. Label every point and keep the values available as text. Accept when the series reproduces from the saved source rows, the chart distinguishes declines and gains, and the chart fits narrow and enlarged-text layouts. Preserve earlier editions, national details, and comparison links.

### 2026-12-29 · GDP growth map layer

Jordan asked to continue feature work after merging state GDP history. Add real GDP growth as an optional layer on the current national overview. Keep payroll growth as the default. Use the December 23 BEA release and show Q3 2026 relative to Q3 2025. Give the layer its own zero-centered scale and apply it to both the map and the state directory.

Accept when the map and list agree for all 50 states and DC, each state opens its GDP profile, the layer survives Back and reload, and the control works with a keyboard and enlarged text. Keep the original edition, comparison map, national indicator figures, and payroll defaults stable.

### 2026-12-29 · Explore GDP growth by year on the map

Jordan asked to continue feature work after the GDP map. Let readers switch the real GDP map and directory among the seven Q3 year-over-year readings already verified in the December 23 BEA release. Start on the latest year when someone first chooses GDP. Use the same color thresholds for all seven years and extend the scale to show larger declines and gains.

Accept when the map, list, and state history agree for every place and year. A dated link should preserve the selected year and Back should restore it. Selecting a state in a historical year should open the matching row of its GDP history. Keep the latest GDP map links, payroll default, earlier edition, and comparison routes readable.

### 2026-12-29 · US GDP growth history

Jordan asked to continue after the GDP year selector. Add the seven Q3 year-over-year growth readings for the US within the national GDP detail. Use BEA's national A191RX series from the December 23 third estimate. The two latest levels in the download match the saved national extract. Use the existing zero-centered chart and scale so the bars read consistently between the national detail and individual profiles.

Accept when Q3 2020–2026 reproduce from the saved national source rows and the last value matches the +2.3% headline. Keep the nominal GDP figure and source links visible. Verify keyboard, narrow layouts and enlarged text, and confirm that the GDP detail and a historical map year can be restored together. Keep the chart inside GDP details so the national opening remains compact. Recheck the series at the next BEA release and retain the dated detail if the endpoints fail verification.

### 2026-12-29 · National context on the GDP map

Jordan asked to continue after US GDP history. Show the US growth rate for the selected map year and summarize how many of the 50 states and DC grew, declined, or rounded to zero. Use the verified national series for the US rate and count the displayed state readings for the same period. This gives the map a national reference and a way to read the states as a group without choosing peers. There are no new reader or search observations.

Accept when each year matches the national history and all 51 state and DC entries are accounted for. Confirm Q3 2020 shows US growth of −1.4% with 15 growing, 35 declining and one rounding to zero. Keep the existing layer defaults and links. Test the year selector, enlarged text and keyboard updates. Retain the verified edition if the periods diverge on refresh. Recheck at the next BEA release.

### 2026-12-31 · State GDP industry breakdown

Jordan asked to continue feature work after the national map context. Keep the three largest disclosed sectors visible on each current state profile. Add a disclosure for the remaining sectors using the 20 non-overlapping SQGDP2 rows from the saved December 23 BEA extract. Order numeric shares by unrounded value added and list withheld sector names separately. Use the same current-dollar state GDP denominator and quarter as the leading shares. There are no new reader or search observations.

Accept when each profile accounts for all 20 sectors, Indiana manufacturing still shows 25.0%, and DC distinguishes its published 0.0% mining share from its 14 withheld sectors. Keep the quarter, source and difference between output and employment visible. Verify the disclosure with a keyboard, on narrow layouts and with doubled text. The open breakdown should survive Back and reload on an explicit link. Retain the verified breakdown if the next release fails coverage or denominator checks.

### 2027-01-01 · Spending history proposal

Jordan shared four frames of a federal spending animation and asked about state coverage. No reader study or aggregate search evidence supports changing the opening view. Jordan approved [Plan 006](../plans/active/006_spending-history.plan.md) for implementation. Start with a US overview link to the latest verified actual year, cents per dollar spent and a vertical history with optional playback. Check OMB coverage from 1940. Follow with separate state profiles once Census general spending reconciles across all 50 states. Explain DC separately.

Require dated, reconciled totals, accessible year selection, a table and restorable links. Withhold unverified years and preserve the prior edition on refresh failure. At first reader review, revise the interaction or wording unless four of five readers can find a category in two years and distinguish spending shares from their personal tax payments.

### 2027-01-01 · Explore industry shares on the national map

Jordan asked to continue with the industry layer after merging [PR #24](https://github.com/jormarcus/econ-atlas/pull/24). Reuse the verified Q3 2026 BEA shares so readers can see where a given sector accounts for more of state GDP. Keep payroll growth as the default map and start the industry layer on manufacturing. Use the same share bands for every sector. There are no new reader or search observations.

Accept when the map and directory agree for all 20 sectors across all 50 states and DC, withheld figures stay distinct from published zeroes, and selecting a place opens the matching row of its GDP breakdown. Verify sector links, Back, keyboard focus, and narrow layouts with enlarged text. Preserve the earlier edition, GDP growth years, and national indicator links. Retain the verified layer if a future release fails the sector coverage or denominator checks.

### 2027-01-01 · Explore rent burden on the national map

Jordan asked to continue with the rent burden layer after merging [PR #25](https://github.com/jormarcus/econ-atlas/pull/25). Use the existing 2025 ACS B25071 median share of household income that cash renters spend on gross rent. Color the map by the estimates and show each place’s published 90% margin of error in the directory. Keep the directory alphabetical, since estimates may overlap, and keep job growth as the default layer. There are no new reader or search observations.

Accept when all 50 states and DC match the pinned estimates and margins, links open the selected state’s rent burden measure in Housing, and Back returns to the selected map layer. Check keyboard focus, reload, small screens and enlarged text. Preserve previous editions and existing layers. Keep the verified layer if a future ACS vintage fails the geographic coverage or margin checks.

### 2027-01-01 · Explore monthly rent on the national map

Jordan asked to continue after merging [PR #27](https://github.com/jormarcus/econ-atlas/pull/27). Add a monthly rent layer alongside rent burden. Use 2025 ACS B25064 median gross rent, including tenant-paid utilities. Put dollar estimates and the published 90% margins of error in the directory. Keep job growth as the default. There are no new reader or search observations.

Accept when the map, directory and Housing detail agree for all 50 states and DC. Verify that switching between the rent layers updates the units and source, links restore each layer and Back returns to the map selector. Check keyboard access, narrow layouts and doubled text. Preserve previous editions and the existing layers. Keep the verified figures if a future ACS vintage fails the coverage or margin checks.

### 2027-01-01 · Reading the federal timeline

Jordan approved direct labels, historical notes, smoother playback and a mobile readout after reviewing [Plan 006](../plans/active/006_spending-history.plan.md). Keep the vertical timeline and current opening. Use OMB actuals for fiscal 1940–2025. Verify each milestone against the series. Reveal notes as playback reaches them, keep the 1944 gap and preserve signed values. Show the selected purpose, year and share above the chart, following the largest category when none is selected.

Accept when labels fit, cents match the table, pause and scrubbing stop motion, and phone, enlarged text, reduced motion and keyboard checks pass. Keep the table available for narrow bands. At the first reader review, simplify annotations if fewer than four of five readers can find one category in two years. No new reader data is available.

### 2027-01-01 · Desktop spending timeline

Jordan approved a full-width federal chart with fiscal years running left to right on desktop and the breakdown below. Keep the vertical timeline through the existing 850px mobile breakpoint. This updates [Plan 006](../plans/active/006_spending-history.plan.md) following screenshot review. No new reader observations are available.

Verify the same FY 1940–2025 shares, signed 1944 gap, labels, milestones, playback, year and category through resizing. Check keyboard use and doubled text. At the first reader review, revisit the breakpoint if labels collide or readers lose their selection.
