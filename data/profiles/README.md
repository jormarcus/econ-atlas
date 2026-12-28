# Plan 004 profile observations

## Offline verification · 2026-12-28 UTC

The lead retrieved the 2025 agency files on December 28, 2026. The [dated observations](2026-12-28/observations.json) cover all 50 states, DC and the US. Each source entry records the year, retrieval date, agency URL and SHA-256 of the local extract. Run from the repository root with Python 3.10 or later.

```sh
python3 -B scripts/profile_sources.py --observations data/profiles/2026-12-28 --retrieved 2026-12-28 | diff -u data/profiles/2026-12-28/observations.json -
python3 -B -m unittest discover -s tests -p test_profiles.py
```

The tests compare the rebuild byte for byte and independently check counts, selection, shares, gaps and poverty arithmetic against the extracts. Keep each revision in a fresh directory. The checks establish consistency with the staged files. Replaying the original area files and Census summary file reproduced both extracts byte for byte. The [profile release review](../../docs/research/profile-release.md) clears these two measures for integration with the specified labels, coverage notes and credits. The latest common year at retrieval was 2025. BLS published final annual averages on August 28, 2026. Census released the one-year estimates and Summary File on October 29, 2026.

### Private employment

The [QCEW extract](2026-12-28/qcew.csv) uses the BLS 2025 annual area files. Substitute the two-digit FIPS code or US for `{}` in the URL template. See the [US file](https://data.bls.gov/cew/data/api/2025/a/area/US000.csv), [Indiana file](https://data.bls.gov/cew/data/api/2025/a/area/18000.csv) and [annual layout](https://www.bls.gov/cew/about-data/downloadable-file-layouts/annual/naics-based-annual-layout.htm).

All 52 private totals are positive and disclosed. The 1,039 data rows include 52 totals and 135 sector rows flagged `N` (suppressed). Treat flagged zeros as unavailable. DC lacks code 21 entirely. The 136 gaps affect 22 places. All 19 tracked US sectors are available. Each state and DC has a qualifying specialization among disclosed sectors. Show the missing sectors for each affected place. Missing sectors could change the selection. The US record supplies the national `privateJobs` denominator and has a null observation.

The selected sector carries local and US annual average job counts, their shares and the local minus US gap in percentage points. Selection uses exact ratios. Shares and gaps are rounded independently to two decimals. Indiana has 517,571 manufacturing jobs out of 2,790,648 private jobs, or 18.55%. The US has 12,579,906 out of 133,160,274, or 9.45%. The gap is 9.10 points. See the selection rules below.

### Poverty

The [poverty extract](2026-12-28/poverty.dat) uses the Census Bureau's [2025 ACS one-year summary file](https://www2.census.gov/programs-surveys/acs/summary_file/2025/table-based-SF/data/1YRData/acsdt1y2025-b17001.dat) and [B17001 definitions](https://api.census.gov/data/2025/acs/acs1/groups/B17001.html). The US geography is `0100000US` and state IDs start with `0400000US`. The [table universe](https://data.census.gov/table/ACSDT1Y2025.B17001) and denominator are the population for whom poverty status is determined (E001). The numerator is the subset below the poverty level in the past 12 months (E002). M001 and M002 are the respective 90% margins in people.

For numerator N, denominator D and margins MN and MD, the estimated percent is 100 × p where p = N / D. The derived 90% margin in percentage points is 100 × √(MN² − p² × MD²) / D. If the radicand is negative, use the conservative ratio formula with addition inside the square root. All 52 rows used subtraction. See the Census Bureau's [ACS handbook, appendix 3](https://www.census.gov/content/dam/Census/library/publications/2020/acs/acs_general_handbook_2020.pdf).

Label the result as people below the poverty level in the past 12 months, with the 90% margin in percentage points. The percentage and margin are rounded independently to one decimal. Use the source counts and margins for further calculations. These approximations reflect sampling uncertainty. A state and the US overlap geographically, so a difference alone cannot establish statistical significance. Missing rows, invalid counts and unavailable margins stop the rebuild.

## Source credits

Credit the U.S. Bureau of Labor Statistics for 2025 QCEW annual private employment by area and industry and the U.S. Census Bureau for the 2025 ACS one-year Summary File, Detailed Table B17001. Both were retrieved December 28, 2026. Identify Econ Atlas as the source of the shares, gaps, sector selection, poverty percentage and approximate margin. See [BLS reuse guidance](https://www.bls.gov/opub/copyright-information.htm) and [Census citation guidance](https://www.census.gov/about/policies/citation.html).

## Separate S1701 importer

The original importer accepts an annual QCEW CSV and two Census subject-table responses. Its instructions apply only to those inputs.

1. Confirm the latest comparable annual QCEW release and extract the single CSV from the BLS archive. Check the [annual layout](https://www.bls.gov/cew/about-data/downloadable-file-layouts/annual/naics-based-annual-layout.htm) and compare the private totals to published state and national rows.
2. Confirm the latest comparable ACS one-year release. Save the two raw Census API JSON arrays from the same vintage. For example, use the [state query](https://api.census.gov/data/2024/acs/acs1/subject?get=S1701_C03_001E,S1701_C03_001M&for=state:*) and [US query](https://api.census.gov/data/2024/acs/acs1/subject?get=S1701_C03_001E,S1701_C03_001M&for=us:1) with the verified year. The arrays lack a year field. Check both request URLs and the [S1701 definitions](https://api.census.gov/data/2024/acs/acs1/subject/groups/S1701.html) before importing.
3. Set the shell variables below to the actual input paths, years and UTC retrieval dates in YYYY-MM-DD format. Keep the original files and release notes with each edition. Use a fresh output path for each revision.

```sh
python3 -B scripts/profiles.py "$QCEW_CSV" "$ACS_STATES" "$ACS_US" \
  --qcew-year "$QCEW_YEAR" --acs-year "$ACS_YEAR" \
  --qcew-retrieved "$QCEW_DATE" --acs-retrieved "$ACS_DATE" > "$PROFILE_OUTPUT"
```

The importer writes JSON to stdout after validation. Check exit status before using the file. Provenance records the expected URLs, supplied years and dates, input filenames and SHA-256 hashes of the extracted CSV and raw JSON files. The operator verifies origin and vintage. Review gaps, counts, margins and changes against prior editions before release.

## Interpretation

- Places use two-digit state FIPS codes including DC, plus US. QCEW takes state totals `ss000` and `US000`, private ownership 5, annual quarter A and `annual_avg_emplvl`. These are covered jobs by workplace, so a worker can hold multiple jobs. Each place needs one positive, disclosed industry 10 total in the requested year. The importer rejects duplicates and sector sums above the denominator. Unclassified jobs can leave a remainder.
- The 19 broad NAICS sectors include combined manufacturing, retail and transportation sectors. Blank, absent or disclosure-flagged counts have null shares. Missing US counts also prevent a gap. The two missing lists expose coverage separately. Use the published national denominator and counts directly.
- Each share is 100 times sector jobs divided by private jobs. Subtract the US share in percentage points. Among comparable sectors with an exact local share of at least 5%, select the largest strictly positive gap. Ties favor the lowest code. With no qualifying gap, report the largest disclosed local sector with the same tie rule and disclose coverage. No local sectors or a US profile yields a null observation. Selection uses exact fractions before conversion to JSON numbers.
- For the separate subject-table importer, ACS S1701_C03_001E measures the percent of people below the poverty level in the population for whom poverty status is determined, over the past 12 months. S1701_C03_001M gives the 90% margin in percentage points. Missing or out-of-range pairs are null. Show both estimates and margins, flag overlapping or touching intervals as inconclusive and avoid claims of statistical significance from this descriptive comparison. The ACS period is independent of the QCEW year.
