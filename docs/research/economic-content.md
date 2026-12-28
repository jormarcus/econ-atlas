# What would make someone look twice?

Research for discussion · 2026-12-27 · [Plan 002](../plans/archive/002_3d-atlas.plan.md)

**Test a question with two defensible answers, then a project with two defensible dates.** Both teach readers to ask what a claim measures. The former gives every state a way in. The latter makes the atlas worth revisiting when a local promise comes due. Neither requires an opinion about which state is “winning.”

These are historical references to agency publications, not current app results. Before displaying figures in a prototype, reproduce them in dated, attributed `/data` files, reconcile revisions, and check source notices. The prototype data discussed below resides on `feat/prototype` at `6fc5870`, separate from the plans branch.

## A factory makes the news. Where are these jobs a bigger part of working life?

The [BLS manufacturing feature, including its map and sortable table](https://www.bls.gov/opub/ted/2023/a-look-at-manufacturing-jobs-on-national-manufacturing-day.htm) gives a useful historical check on any future calculation.

| 2022 annual average | Private manufacturing jobs | All private jobs | Manufacturing share |
| --- | ---: | ---: | ---: |
| California | 1,335,789 | 15,438,555 | 8.7% |
| Indiana | 541,112 | 2,733,492 | 19.8% |
| US | 12,759,129 | 128,718,060 | 9.9% |

Start with California and Indiana in that order. Tap **Out of every 100 private jobs**. Keep the order and redraw the scale from zero. Indiana has about 20 per hundred, California about nine. A large industry and a place where it accounts for a large share of work are different ideas. This says nothing about productivity, wages, skill or the impact of a specific plant.

Give the next turn to the reader. **Try my state** repeats the question with the US as a reference, even if the answer is unremarkable. **What do they make?** changes the denominator. Label the new frame “Inside Indiana manufacturing” and show transportation equipment at 25.8% of those jobs, with the remaining industries alongside. The [same BLS article](https://www.bls.gov/opub/ted/2023/a-look-at-manufacturing-jobs-on-national-manufacturing-day.htm) supplies the breakdown. Don't equate transportation equipment with cars alone.

**The data changes the proposed sequence.** The prototype's `bls-state-jobs.json` has total nonfarm jobs and unemployment. Its `bea-state-gdp.json` industry mix measures value added. Neither contains manufacturing employment. For this comparison, select matching private ownership, annual average employment, state and US, manufacturing and all industries from [BLS QCEW files](https://www.bls.gov/cew/about-data/data-files-guide.htm). Use the latest verified common year for a current edition. Compute the shares directly. The [published location quotient](https://www.bls.gov/cew/about-data/location-quotients-explained.htm) uses all ownerships as its reference, so its 2.04 for Indiana answers a slightly different question.

BLS [warns about administrative changes](https://www.bls.gov/news.release/cewqtr.tn.htm) in QCEW. Resist adding a decade slider to this snapshot. For a historical view, verify coverage of matching manufacturing and total private [CES](https://www.bls.gov/web/empsit/cesfaq.htm) series first, then use that source throughout the comparison. Show both counts over time. A share can rise while employment falls if other jobs disappear faster.

**Cheapest rehearsal with existing data.** Use the same places and a different question. From August 2024 to August 2025 California added an estimated 73,800 nonfarm payroll jobs (+0.41%), Indiana 19,900 (+0.61%). The following August-to-August window shows California gaining 122,200 and Indiana losing 15,000. These are calculations from the prototype's [BLS CES](https://www.bls.gov/sae/) snapshot retrieved 2026-11-29, seasonally adjusted. Subtract the August levels in thousands and multiply by 1,000 for jobs, divide the difference by the starting level for growth. Show sampling uncertainty before making competitive claims. This tests whether the interaction makes sense, but it loses the concrete factory connection.

## Did the train they promised ever open?

One Washington route is a stronger stress test for the Projects proposal than a board of pins. Show the extension north of Seattle and let the reader reveal earlier promises under the opening date.

| When the source spoke | What a reader could know then |
| --- | --- |
| [2016 expansion schedule](https://www.soundtransit.org/get-to-know-us/news-events/news-releases/sound-transit-kicks-east-link-light-rail-construction) | Sound Transit included Lynnwood in its plans for 2023. |
| [2019 groundbreaking](https://www.soundtransit.org/get-to-know-us/news-events/news-releases/sound-transit-breaks-ground-lynnwood-link-extension) | The agency expected four new stations in 2024. |
| [August 30, 2024 service opening](https://www.soundtransit.org/get-to-know-us/news-events/news-releases/light-rail-to-lynnwood-opens) | Trains began serving four stations on the 8.5-mile extension. |

The opening met the groundbreaking year's schedule and came later than the earlier projection. Neither source establishes the earliest promise or final cost. The [federal grant and loan announcement](https://www.transit.dot.gov/about/news/us-department-transportation-announces-1-billion-grant-agreement-658-million-loan) answers a funding question. It cannot verify what was spent.

Now try the neighboring East Link. The [2016 announcement](https://www.soundtransit.org/get-to-know-us/news-events/news-releases/sound-transit-kicks-east-link-light-rail-construction) expected service in 2023. The [Lynnwood release](https://www.soundtransit.org/get-to-know-us/news-events/news-releases/light-rail-to-lynnwood-opens) records the initial Eastside opening in April 2024. [The crossing into Seattle](https://www.soundtransit.org/get-to-know-us/news-events/news-releases/link-light-rail-opens-across-lake-washington) opened March 28, 2026. “Open” depended on where you wanted to go.

**Editorial cost test.** Record segment, event, source publication date, event or target date, precise scope, last check and next check. Preserve superseded forecasts. Separate physical progress, funding and service. Show unknowns, and seek an independent oversight report before explaining delays. Time the effort to refresh both examples. If a second reader cannot reconstruct the conclusion from the links, keep the story out. Curated examples cannot justify a statewide success rate.

## Two ways to test whether the idea travels

- **Who leads in wind power?** In 2024 [Texas](https://www.eia.gov/states/TX/) generated the most wind electricity. [Iowa](https://www.eia.gov/states/IA/overview) had the highest wind share of its own generation, 63%. Let the visitor predict which map would answer each question. Use matching annual net generation by source and state from [EIA](https://www.eia.gov/electricity/data/state/), holding producer coverage fixed. Don't place Texas's share of *US wind* and Iowa's share of *Iowa electricity* on one scale. Electricity can cross state lines.
- **Can rent go up while taking a smaller bite out of income?** From 2022 to 2023 inflation-adjusted median gross rent rose 9.1% in New Mexico while the rent share of income fell. Florida saw rent rise 8.2% and the share rise too. [Census Figure 1 and discussion](https://www.census.gov/library/stories/2024/09/acs-rent-burden.html) distinguish statistically detectable movements. Display rent including utilities beside the published median household-level rent share. Dividing two statewide medians does not recover that share. Changing incomes and who rents could both matter. These surveys do not follow the same people through a lease renewal.

## Which questions can sustain a second visit?

| Reader question | Source and timing | Feasibility and boundary |
| --- | --- | --- |
| Where is a particular industry unusually common? | [QCEW](https://www.bls.gov/cew/about-data/data-files-guide.htm), quarterly with annual averages | Start with broad sectors. Keep suppressed cells missing. Define a narrow category such as computer and electronic product manufacturing instead of claiming to measure all “tech.” |
| Does the state produce more while hiring less? | [BEA state GDP](https://www.bea.gov/help/faq/100), quarterly and annual, [CES](https://www.bls.gov/web/empsit/cesfaq.htm), monthly | Feasible with a common period. Use real GDP growth and an average of monthly job levels. Output, jobs and residents' incomes can move differently. |
| Where does the same occupation pay more? | [BLS OEWS](https://www.bls.gov/oes/oes_emp.htm) annual estimates and [BEA regional price parities](https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area) annual | Compare median wages within a job and year. Adjust by the local price index relative to the US. This is approximate purchasing power, with no personal tax or household budget assumptions. Spatial price gaps differ from inflation. |
| Are builders adding housing where people move? | [Census permits](https://bhs.econ.census.gov/bhs/bps/about.html) monthly and annual, [population components](https://www.census.gov/data/datasets/time-series/demo/popest/2020s-state-total.html) annual | Start with annual units authorized per thousand residents. Split domestic and international migration from births and deaths, use one vintage and label July versus calendar windows. [Completion requires different evidence](https://www.census.gov/construction/pdf/nrc_relationships.pdf). |
| Are homes becoming easier to afford? | [ACS](https://www.census.gov/library/stories/2024/09/acs-rent-burden.html) annual state estimates | Focus on renters first. Check [margins of error](https://www.census.gov/help/topics/faq.do-i-need-to-consider-the-margins-of-error-when-comparing-american-community-survey-acs-estimates.html), omit [experimental 2020 one-year comparisons](https://www.census.gov/programs-surveys/acs/guidance/comparing-acs-data/2020.html) and avoid overlapping five-year windows. |
| Which power projects actually started operating? | [EIA-860M](https://www.eia.gov/electricity/data/eia860m/) monthly preliminary inventory, annual [EIA-860 and generation files](https://www.eia.gov/electricity/data/state/) | Best candidate for repeated project tracking. Match plant and generator IDs across vintages. Investigate disappearances and revisions. Capacity, operation and electricity produced are three separate claims. |
| How much federal investment arrived? | [USAspending](https://www.usaspending.gov/data/data-sources-download.pdf) by reporting stream, review monthly alongside event-driven project documents | Use place of performance where appropriate, distinguish obligations and outlays, reconcile modifications. A grant may fund part of a private build. Avoid adding both. |
| Which residents account for more healthcare spending? | [CMS state of residence](https://www.cms.gov/data-research/statistics-trends-and-reports/national-health-expenditure-data/state-residence), annual observations released in batches, linked series through 2020 | Historical only. Spending per resident includes multiple payers. It does not measure an individual's out-of-pocket costs or quality. |
| What else goes into making a car? | [BEA industry accounts](https://www.bea.gov/resources/learning-center/about-industry-economic-accounts), annual national tables | Start with observed direct supplier purchases. A later hypothetical change in final demand can use [total requirements](https://www.bea.gov/help/glossary/total-requirements-table) once, with fixed input shares. Gross output includes intermediate sales. Avoid city-level supplier routes, GDP gains or employment forecasts. Verify the table actually separates motor vehicles before promising this example. |

## Discover leads without automating judgment

1. Build comparable groups by measure, population covered, period, units, price basis, geography, adjustment and vintage. Reject missing denominators, suppressed observations and broken series. Record source dates independently of download dates.
2. Start with three checks. Did two places reverse order between total and share? Did the local trend diverge from the national trend over the same interval? Did a dated milestone change for the same segment? Save both sides and the baseline with each candidate.
3. Check unrounded differences, sample uncertainty, meaningful magnitude, and sensitivity to a neighboring period or revision. A large search across states will produce chance outliers. Treat these as editorial leads and avoid publishing a winner on tiny gaps. For a changed target date, require the earlier and newer document side by side.
4. Prefer a clear question and a useful next action over the largest numerical surprise. Rotate regions and include ordinary cases. A place near the national share may still have a distinctive subindustry. If nothing passes, keep the last dated story.
5. Let AI suggest a question from the verified comparison. A person checks the phrasing, especially words like “because,” “booming,” or “failed.” Publish the arithmetic and an alternative explanation where relevant. A policy remedy needs separate evidence of effects and tradeoffs.
