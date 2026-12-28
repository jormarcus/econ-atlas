# Profile release review

**28 December 2026 UTC · [Plan 004](../plans/active/004_state-comparison.plan.md) · [Delivery register](../plans/004-delivery.md)**

**Clear the 2025 private employment and poverty observations for profile integration** at `e71a0b1cc0ca31dfb1db28629b686fcfac5f99e5`. Use the [28 December snapshot](../../data/profiles/2026-12-28/observations.json) with the coverage notes and credits below. Hold any claim that a sector leads across undisclosed industries. The [comparison release](comparison-release-review.md) still requires its own ACS migration and verification.

The recorded source replay reproduced both extracts byte for byte. The [offline checks](../../data/profiles/README.md) reproduced the JSON and verified the calculations against those extracts. The agency pages below establish release timing and definitions. The snapshot records retrieval dates and extract hashes.

## Latest common year and corrections

**2025** is the latest common year for annual QCEW and ACS one-year detailed tables as of retrieval. Each measure uses the same year across all 50 states, DC and the US. QCEW averages monthly workplace jobs over the calendar year. ACS asks about income in the 12 months before each interview.

- **QCEW.** BLS released preliminary 2025 annual averages with fourth quarter 2025 on **2 June 2026** and final averages with first quarter 2026 on **28 August 2026**. The 2 December update covered second quarter 2026. The calendar schedules fourth quarter 2026 for 27 May 2027. [Release calendar](https://www.bls.gov/cew/release-calendar.htm) · [2025 annual bulletin notice](https://www.bls.gov/cew/notices/2026/employment-and-wages-annual-averages-2025.htm)
- **QCEW correction.** Some files released 19 December 2025 lacked revised first-quarter 2025 data. BLS replaced them on 7 January 2026, before both annual releases. The notices reviewed show no later correction to the 2025 annual employment files. Use the final annual rows. [Erratum](https://www.bls.gov/cew/notices/2026/errata-notice-qcew-data-files-update-first-quarter-2025-01-07-2026.htm) · [Notices](https://www.bls.gov/cew/notices/home.htm)
- **ACS.** Census released the 2025 one-year estimates on **29 October 2026** and specified same-day availability for the one-year Summary File. B17001 is a detailed table. The 65,000 population threshold covers the selected geographies. The upcoming 2021–2025 five-year estimates cover a different period. [Release and file timing](https://www.census.gov/programs-surveys/acs/news/data-releases/2025/release.html) · [2025 Summary File](https://www.census.gov/programs-surveys/acs/data/summary-file/2025.html)
- **ACS correction.** The 2025 erratum concerns occupation coding using outdated education categories. Census identifies affected occupations and gives no correction to B17001 or B15003. The education questionnaire change separately affects the column mapping below. [Errata index](https://www.census.gov/programs-surveys/acs/technical-documentation/errata.html) · [Erratum 153](https://www.census.gov/programs-surveys/acs/technical-documentation/errata/153.html)

## Private jobs by industry

Use **2025 annual average private jobs** and **Share of private jobs** for both places. Show **State minus US (percentage points)** for the selected sector. QCEW counts filled jobs by workplace, including multiple jobs held by one person. Coverage comes primarily from unemployment insurance records and excludes self-employment. [BLS coverage and definitions](https://www.bls.gov/cew/questions-and-answers.htm)

Use `ss000` for each state or DC and `US000` for the national reference, `year=2025`, `qtr=A`, `own_code=5` (private). Take `annual_avg_emplvl` for the sector and code 10 (total, all industries). The published US private total of 133,160,274 matches the extract. [Annual fields](https://www.bls.gov/cew/about-data/downloadable-file-layouts/annual/naics-based-annual-layout.htm) · [Ownership](https://www.bls.gov/cew/classifications/ownerships/ownership-titles.htm) · [US coverage table](https://www.bls.gov/cew/publications/employment-and-wages-annual-averages/current/chart-data.htm)

For each geography, share = 100 × sector jobs ÷ total private jobs. Gap = local share − US share. Among the 19 tracked sectors with both counts available, choose the largest strictly positive gap where the local share is at least 5%. Break ties by lowest code. Use exact ratios for selection and round each share and gap independently to two decimals. If no sector qualifies, label the largest disclosed local sector **Largest covered sector** with the same tie rule. Withhold the gap if the US count is unavailable. With no local sector or for the US itself, omit the selection.

All 52 totals are positive and disclosed. Of 988 possible sector cells, 135 have disclosure code `N` and DC lacks code 21. Treat flagged counts, including placeholder zeros, blanks and absent rows as unavailable. The 136 gaps affect 22 places. All 19 national counts are available and all 51 local profiles qualify. For each affected profile, name the missing sectors using the BLS dictionary and say **Missing industries could change which industry stands out.** Use the full private total even with missing sectors.

The [BLS industry dictionary](https://www.bls.gov/cew/classifications/industry/industry-titles.htm) supplies the labels for the 12 selected codes.

| Code | Industry |
| --- | --- |
| 21 | Mining, quarrying, and oil and gas extraction |
| 23 | Construction |
| 31-33 | Manufacturing |
| 42 | Wholesale trade |
| 44-45 | Retail trade |
| 48-49 | Transportation and warehousing |
| 51 | Information |
| 52 | Finance and insurance |
| 54 | Professional, scientific, and technical services |
| 61 | Educational services |
| 62 | Health care and social assistance |
| 72 | Accommodation and food services |

## Poverty

Use **People below the poverty level in the past 12 months (%) · 2025 ACS one-year estimate**. The universe is people for whom poverty status is determined. Show the **90% margin of error (percentage points)** beside each estimate. [B17001 table and universe](https://data.census.gov/table/ACSDT1Y2025.B17001) · [2025 variables](https://api.census.gov/data/2025/acs/acs1/groups/B17001.html)

In the Summary File, D = `B17001_E001` (total), N = `B17001_E002` (below poverty), MD = `B17001_M001` and MN = `B17001_M002` (margins in people). All 52 geographies have valid counts and margins. The US numerator of 39,264,183 also appears in the indexed Census table.

With p = N ÷ D, report 100 × p and an approximate margin of 100 × √(MN² − p² × MD²) ÷ D. The numerator is a subset of the denominator. Use addition inside the root for a negative radicand. All 52 used subtraction. Round each result independently to one decimal. The margin measures sampling uncertainty. Treat touching or overlapping intervals as inconclusive and keep state versus US comparisons descriptive because the populations overlap. [Census proportion and ratio formulas](https://www2.census.gov/programs-surveys/acs/tech_docs/accuracy/2018_ACS_Accuracy_Document_Worked_Examples.pdf#page=6) · [2025 accuracy guidance](https://www2.census.gov/programs-surveys/acs/tech_docs/accuracy/ACS_Accuracy_of_Data_2025.pdf#page=22)

## Independent education mapping check

The [2025 B15003 dictionary](https://api.census.gov/data/2025/acs/acs1/groups/B15003.html) confirms **Population age 25 and older with a bachelor’s degree or higher (%)** = 100 × (`B15003_020E` + `B15003_021E` + `B15003_022E` + `B15003_023E`) ÷ `B15003_001E`. These are bachelor’s, master’s, professional school and doctorate degrees over the total population 25 and over. Census merged three early schooling categories into “Less than grade 1.” The 2025 series ends at 023. Keep 022–025 for the [2024 edition](https://api.census.gov/data/2024/acs/acs1/groups/B15003.html). This check clears the mapping only. Verify the 52 estimates and annotations before migrating the row. [Question change](https://www.census.gov/programs-surveys/acs/technical-documentation/user-notes/2026-02.html)

## Reuse and integration

The published federal statistical aggregates can be reproduced with source credit. BLS permits reuse of its public-domain material and requests citation. Census provides public-use guidance for reuse and derived estimates. Credit each agency for its original data and Econ Atlas for the calculations and selection. [BLS copyright](https://www.bls.gov/opub/copyright-information.htm) · [Census citation guidance](https://www.census.gov/about/policies/citation.html) · [17 USC § 105](https://uscode.house.gov/us/usc/t17/s105/)

- U.S. Bureau of Labor Statistics, Quarterly Census of Employment and Wages, 2025 annual averages, private employment by area and industry. Released 28 August 2026, retrieved 28 December 2026. Econ Atlas calculated shares, gaps and sector selection.
- U.S. Census Bureau, American Community Survey, 2025 one-year Detailed Table B17001, Summary File. Released 29 October 2026, retrieved 28 December 2026. Econ Atlas calculated the percentage and approximate 90% margin.

The profile uses the Census Summary File. For services using the Census Data API, display the agency’s notice prominently and follow its confidentiality and attribution terms. [API terms](https://www.census.gov/data/developers/about/terms-of-service.html)

Before display, check the rendered labels, missing-sector notes, credits and dated links against the snapshot. Recheck notices on correction or annual release. Preserve the dated files and log changed cells in a fresh edition. Hold a replacement if coverage, definitions or replay checks fail. Reader testing remains open under the delivery register.
