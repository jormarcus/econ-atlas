# Comparison release review

**28 December 2026** · [Plan 004](../plans/archive/004_state-comparison.plan.md#publication-rules) · [Snapshot](../../data/comparison.json) at `4bfe65d885f0db6f74c4390d6f13cb142a239093`

**Original December release.** The 2024 ACS rows are one annual release behind. FY 2024 school finances and calendar 2025 BEA prices and spending match the latest annual releases identified. The 2024 spending baseline must come from the same revised edition as 2025. The checks below support a dated comparison, with outstanding source and revision checks before release.

## Integration check · 28 December 2026

After the cloud audit, the lead retrieved the seven Census Reporter tables, Census workbook and both BEA archives from the recorded URLs. The BEA consumption file includes eight regional aggregates. After excluding those codes, the builder reproduced all 1,664 numeric fields and the exact approved file digest. Both spending years came from that same SAPCE2 file. This resolves the reproduction gap for the dated edition. The [r2 candidate](../../data/2026-12-r2/README.md) subsequently migrated to the 2025 Census Summary File. Its full download replay matched the dated snapshot. This clears the vintage gap for r2 while keeping the original edition reproducible.

## Scope and evidence

The file records retrieval on 28 December 2026. Each of the 50 states, DC and the US has the same 32 numeric fields, all finite and nonnegative. The [extractor](../../scripts/snapshot.py) selects a separate national record. The [measure definitions](../../src/atlas.ts) supply the years, which the JSON itself omits. Compare places within each row and period. A fiscal year, an ACS survey year and a calendar year describe different windows.

I compared the committed values with agency release highlights and indexed Census table entries, and checked the extraction rules against agency metadata. Direct downloads returned HTTP 403 at the network proxy. The web reader could read publication pages and ACS variable dictionaries but could not unpack the school workbook or BEA archives. The repository retains no original responses, hashes or release IDs. The retrieval date alone cannot establish the exact source edition. The checks below distinguish corroborated values from mappings that still need source files.

## ACS one-year detailed tables

Census released the [2024 one-year estimates on 11 September 2025](https://www.census.gov/programs-surveys/acs/news/updates/2025.html) and the [2025 one-year estimates on 29 October 2026](https://www.census.gov/programs-surveys/acs/news/data-releases/2025/release.html). Both cover the comparison geographies. The snapshot requests `acs2024_1yr` through Census Reporter. Use the 2025 one-year detailed tables for the next edition, subject to checking each estimate and margin across all 52 places. Keep the 2024 edition identifiable. The [2025 dictionary](https://api.census.gov/data/2025/acs/acs1/groups.html) retains the housing and income field IDs below, with income expressed in 2025 dollars.

| Field | 2024 Census table | Definition and extraction |
| --- | --- | --- |
| income | [B19013](https://api.census.gov/data/2024/acs/acs1/groups/B19013.html) | Median household income in the past 12 months, in 2024 inflation-adjusted dollars. |
| rent | [B25064](https://api.census.gov/data/2024/acs/acs1/groups/B25064.html) | Median monthly gross rent for units paying cash rent, including tenant-paid utilities and fuels. |
| burden | [B25071](https://api.census.gov/data/2024/acs/acs1/groups/B25071.html) | Median gross rent as a percentage of household income for cash renters. Use the published median directly. The API concept title says “Dollars” but the variable is a percentage. |
| home | [B25077](https://api.census.gov/data/2024/acs/acs1/groups/B25077.html) | Median value of owner-occupied housing units in dollars. |
| tax | [B25103](https://api.census.gov/data/2024/acs/acs1/groups/B25103.html) | Median annual real estate taxes paid on owner-occupied units, total across mortgage statuses. |
| owners | [B25003](https://api.census.gov/data/2024/acs/acs1/groups/B25003.html) | 100 × owner-occupied units (002) ÷ all occupied units (001). |
| degree | [B15003](https://api.census.gov/data/2024/acs/acs1/groups/B15003.html) | 100 × sum of bachelor’s, master’s, professional school and doctorate counts (022–025) ÷ population age 25 and older (001). |

**Required mapping change.** In [2025 B15003](https://api.census.gov/data/2025/acs/acs1/groups/B15003.html), use **020–023** over 001. Census combined three early schooling categories into one. Reusing 022–025 would omit bachelor’s and master’s degrees and request two nonexistent fields. Preserve the 2024 mapping for the dated edition. [Census questionnaire change](https://www.census.gov/programs-surveys/acs/technical-documentation/user-notes/2026-02.html)

The five medians use 001 estimates and published 90% margins of error (`_001E` and `_001M` in the Census API). Indexed 2024 Census entries agree with the snapshot for US [income](https://data.census.gov/table/ACSDT1Y2024.B19013?q=B19013) ($81,604 ± $128), [gross rent](https://data.census.gov/table/ACSDT1Y2024.B25064?q=B25064) ($1,487 ± $3), [rent share](https://data.census.gov/table/ACSDT1Y2024.B25071?q=B25071) (30.9% ± 0.1 percentage point), [taxes](https://data.census.gov/table/ACSDT1Y2024.B25103?g=010XX00US) ($3,211 ± $7) and [Indiana rent](https://data.census.gov/table/ACSDT1Y2024.B25064?g=040XX00US18) ($1,104 ± $11).

The local opening gives Washington $1,824 versus Indiana $1,104, a $720 monthly gap. Their separately reported burdens are 30.4% and 29.3%, a 1.1 percentage-point gap. Washington rent and both state burdens still need direct source verification. Retain the interval caution and describe the two calculated shares as estimates without calculated margins. Check annotations, suppression and open-ended medians before comparing. [Census uncertainty guidance](https://www.census.gov/help/topics/faq.do-i-need-to-consider-the-margins-of-error-when-comparing-american-community-survey-acs-estimates.html)

The visible [ACS errata](https://www.census.gov/programs-surveys/acs/technical-documentation/errata.html) include a 2025 occupation coding issue outside these measures. The available view did not establish a complete 2024 correction history. Check both years’ errata and user notes against the actual files before certifying the vintage.

## Public school finances

Census released the [FY 2024 Annual Survey of School System Finances on 7 May 2026](https://www.census.gov/newsroom/press-releases/2026/school-system-finances.html). This is the latest comparable annual release located. The [FY 2024 summary tables](https://www.census.gov/data/tables/2024/econ/school-finances/secondary-education-finance.html) cover public elementary and secondary systems. Current spending per pupil is in nominal dollars, without geographic price adjustment. It covers operating costs and excludes capital outlay.

The extractor reads worksheet XML `sheet9.xml`, using column A for place and rounding C, F and I to whole dollars. The [snapshot notes](../../data/README.md) identify these as table 8 current spending, instruction and support services per pupil, respectively. Confirm the sheet title, column headings, enrollment denominator and footnotes in the [workbook](https://www2.census.gov/programs-surveys/school-finances/tables/2024/secondary-education-finance/elsec24_sumtables.xlsx) before relying on the positional mapping. Instruction and support are components. Other current expenses account for the remainder.

The release agrees with all eleven cited current spending totals in the snapshot. US $17,619, NY $31,918, DC $31,529, VT $28,818, NJ $27,234, CT $26,316, ID $11,060, UT $11,347, AZ $12,003, OK $12,162 and MS $12,324. The remaining totals and both component series need workbook reconciliation. The [errata register](https://www.census.gov/programs-surveys/school-finances/data/errata-notes.html) records an FY 2023 reissue on 7 May 2026. I found no FY 2024 reissue there.

## BEA regional prices and consumption

**SARPP.** BEA released [2025 regional price parities on 10 December 2026](https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area). The [release](https://www.bea.gov/news/2026/real-personal-consumption-expenditures-state-and-real-personal-income-state-2025) identifies SARPP All Items, the price level for consumption goods and services including housing rents relative to US = 100 in the same year. The extractor selects line 1 of `SARPP_STATE`. US is 100 and the stored indices round to the published CA 111.3, NJ 109.9, HI 109.8 and DC 108.6. Confirm the line code and full precision in [SARPP.zip](https://apps.bea.gov/regional/zip/SARPP.zip). The December release aligns RPPs with September updates and reports revisions to real PCE for 2021–2024 and real personal income for 2009–2024. Those revision windows alone do not establish which historical RPP cells changed.

**SAPCE2.** BEA released [2025 current-dollar state PCE on 30 September 2026](https://www.bea.gov/data/consumer-spending/state). The [annual update](https://www.bea.gov/information-updates-national-regional-economic-accounts) opened 2021–2024 for revision. The [BEA table catalog](https://apps.bea.gov/itable/?ReqID=70&step=1) identifies SAPCE2 as per capita personal consumption expenditures by major type of product. These are annual dollars per resident, including purchases made on residents’ behalf. The December real PCE release is a separate measure.

The extractor takes both years from `SAPCE2__ALL` in [SAPCE.zip](https://apps.bea.gov/regional/zip/SAPCE.zip). The intended line mapping below follows the code and [snapshot notes](../../data/README.md). The archive’s line descriptions, units and values remain unverified.

| Line | Field | Consumption category |
| --- | --- | --- |
| 1 | total | Personal consumption expenditures |
| 9 | food | Food and beverages purchased for off-premises consumption |
| 15 | housing | Housing and utilities |
| 16 | health | Health care |
| 17 | transit | Transportation services |
| 11 | fuel | Gasoline and other energy goods |
| 10 | clothing | Clothing and footwear |
| 18 | recreation | Recreation services |

Use the broader line 17 definition when interpreting `transit`. The displayed categories are a selection. Each `Prior` field is 2024 and the corresponding unsuffixed field is 2025. The app calculates 100 × (2025 ÷ 2024 − 1) for positive baselines. These changes include prices and reflect spending per person. BEA’s headline growth in aggregate spending cannot validate those rates. Verify both years against the same release, including the US series, before clearing any trend.

## Reuse and release checks

- Credit the U.S. Census Bureau with survey, table, period and access date. Identify Atlas calculations separately. The snapshot uses Census Reporter as intermediary. Its CC BY 4.0 notice covers original text and visualizations. Confirm any separate API conditions before redistributing intermediary responses. For direct Census Data API use, follow the attribution and non-endorsement notice in the API terms. [Census citation guidance](https://www.census.gov/about/policies/citation.html) · [Census Reporter](https://censusreporter.org/about/) · [Census API terms](https://www.census.gov/data/developers/about/terms-of-service.html)
- BEA permits reproduction of its public-domain material unless otherwise stated and requests source credit. Credit the U.S. Bureau of Economic Analysis, table and vintage. Check any file-specific exceptions. [BEA reuse policy](https://www.bea.gov/help/faq/145)
- Before release, retain dated agency inputs, release dates, retrieval times, hashes and correction notices. Check geography, year, line labels, units and missing-value flags before matching every field to all 52 source records. Preserve the previous edition and log changes by place, measure and period. Withhold unresolved rows under Plan 004. Revisit on an agency correction or the next annual release.
