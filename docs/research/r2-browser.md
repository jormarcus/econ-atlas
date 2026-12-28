# December r2 browser review

Codex Cloud · `jormarcus/econ-atlas` · `4811b735ee8ac401568a6b514749f06595fb59b7` · [Plan 004 register](../plans/004-delivery.md)

The dated comparisons, profile details, rankings and local search worked in Chromium. The 320px unemployment headline overflowed with doubled text. At every width, enlarged selectors truncated Washington. The candidate remains in review.

## PR captures

Playwright Chromium 156.0.8078.79 on Linux, Next 15.5.29 dev, device scale 1. The PNGs use normal text. Phone captures end at the selected row or show the expanded profile section. Desktop captures include the full profile and open Trends sources.

| r2 route | Phone · 390px | Desktop · 1440px |
| --- | --- | --- |
| `#2026-12-r2/WA/IN/Overview/rent` | [Opening](../design/screenshots/qa/r2-opening-390.png) | [Opening](../design/screenshots/qa/r2-opening-1440.png) |
| `#2026-12-r2/IN/US/Overview/income` | [Indiana profile](../design/screenshots/qa/r2-profile-390.png) | [Indiana profile](../design/screenshots/qa/r2-profile-1440.png) |
| `#2026-12-r2/WA/IN/Trends/unemployment` | [Unemployment](../design/screenshots/qa/r2-trends-390.png) | [Unemployment](../design/screenshots/qa/r2-trends-1440.png) |

## Edition and source checks

- Both `/` and `/#2026-12/WA/IN/Overview/rent` showed Washington $1,824 and Indiana $1,104, a $720 monthly gap. The 2024 rent shares were 30.4% and 29.3%. Sources showed 2024 ACS, WA ±14 and IN ±11, with Census Reporter links for B25064 and B25071. [First edition](../../data/comparison.json)
- The r2 opening showed $1,873 and $1,187, a $686 gap. The 2025 shares were 30.3% and 29.3%, with a warning that the estimates overlap within their margins of error. Sources showed WA ±16 and IN ±12 for rent and linked the 2025 ACS groups B25064 and B25071. [Candidate snapshot](../../data/2026-12-r2/snapshot.json)
- The old unemployment hash displayed the original rent opening. An unemployment search returned no match in that edition. The Ohio payroll card opened WA/OH Trends jobs with October 2026 preliminary data on the original edition and November 2026 preliminary data on r2. The original Indiana/US profile omitted the r2 jobs and poverty section.
- An unavailable r3 Indiana/US home value link showed a warning and offered the December 2026 edition. Accepting it retained Housing, home value, high ranks and sources.

## Profiles

The first r2 profile visit requested the separate ProfileContext JavaScript chunk. Both profiles rendered on direct navigation. Indiana also loaded after keyboard search and after Back from Alabama. Enter expanded the industry question and Tab reached the local QCEW link. Both profiles showed 2025 local and US private job counts, the 5% selection rule, named missing industries and a warning that missing or withheld figures could change the selection. The links pointed to 2025 QCEW areas 18000 or 11000 and US000, plus ACS one-year B17001. [Profile observations](../../data/profiles/2026-12-28/observations.json)

| Place | Private jobs in selected industry | Local / US share | Reported gap | Missing industries | Poverty estimate ± 90% margin |
| --- | --- | --- | --- | --- | --- |
| Indiana | Manufacturing · 517,571 | 18.55% / 9.45% | +9.10 points | 5 of 19 | 11.9% ± 0.4 points |
| DC | Professional, scientific and technical services · 115,138 | 22.39% / 8.07% | +14.31 points | 12 of 19 | 15.9% ± 1.9 points |

The US estimate was 11.8% ± 0.1 points. Indiana showed the overlapping ranges as inconclusive. DC explained that the US includes DC and the estimates alone cannot establish statistical significance. The DC gap matches the stored observation. Subtracting the displayed rounded shares gives 14.32 points.

## Trends, navigation and privacy

- WA unemployment fell from 4.9% to 4.6% and Indiana stayed at 3.5% from November 2025 to November 2026. The row showed −0.3 pp and 0.0 pp, a leftward bar and a zero marker. Sources identified preliminary state and DC rates and linked BLS LAUS Table 1 and US Current Population Survey Table A-1. [Candidate endpoints](../../data/2026-12-r2/snapshot.json)
- Tab and Enter selected unemployment and opened ranks. The board had 51 entries including DC and excluded the US. Indiana, Maine, Texas and Virginia shared rank 12 at 0.0 pp. Lowest first placed DC first at −1.5 pp with rank 51. Back restored low ranks, high ranks and then the closed board after opening sources.
- Swap reversed the columns and preserved unemployment. Home on the second selector changed WA to Alabama. Reset returned to the r2 opening. A keyboard search for Ohio versus US unemployment retained r2 and Back restored the opening.
- A synthetic unmatched phrase produced local topic choices. Across 50 page requests in the desktop flow, all destinations were local. The unmatched marker and matched place phrase were absent from request URLs, bodies and referrers. Storage held the chosen unemployment ID and timestamp under the r2 key. Reload restored the suggestion, the old edition showed its own defaults, and Clear history emptied the r2 list.

## Layout and touch findings

Tested the opening, expanded Indiana and DC profiles and unemployment at 320 × 640 and 390 × 844 with touch and 1440 × 900 with mouse. For the enlarged pass, doubled each element’s computed font size in pixels in the browser. The document fit the viewport in all 12 normal-size views. The six captures showed complete selected rows and profile text. The desktop profile occupied roughly 57% of the comparison panel’s inner width.

- At 320px with doubled text, the word “Unemployment” extended past the right edge. The lead measured 307px of content in 271px and document width reached 332px. The other enlarged views fit the viewport.
- At doubled text the selectors shortened Washington at all widths and Indiana at both phone widths. The search arrow extended below its circular background. The topic strip scrolled horizontally at 390 and 1440 and wrapped at 320. The desktop opening’s project cards also showed internal overflow.
- Cloud Chromium rendered the northeast arrow as a square beside project titles and external links. The labels remained readable.
- With WA/IN selected, taps at the rounded SVG anchors for MA, DC and RI selected each intended state at both phone widths and text sizes. At 390px normal text the MA tap at (341, 258) selected Massachusetts. With DC/RI and RI/DC, the RI anchor remained outside the labels and RI ended on the right in both orders, including at doubled text. [Prior regression](pin-regression.md)

## Verification limits

The focused edition, profile, map and atlas suites passed 19 tests. `tsc --noEmit` passed. pnpm installed the locked dependencies but reported an ignored esbuild lifecycle script. The checks used the installed binaries directly. The lead handles lint and production build. These checks covered rendered data and link destinations without fetching external releases. Physical devices, other browsers, full map boundaries and reader outcomes remain untested.
