# Plan 004 profile importer

## Evidence gap · 2026-12-28 UTC

Cloud returned HTTP 403 at the CONNECT tunnel for the [BLS QCEW downloads](https://www.bls.gov/cew/downloadable-data-files.htm), [2025 annual archive](https://www.bls.gov/cew/data/files/2025/csv/2025_annual_singlefile.zip), [US annual CSV](https://data.bls.gov/cew/data/api/2025/a/area/US000.csv), [2024 ACS subject query](https://api.census.gov/data/2024/acs/acs1/subject?get=NAME,S1701_C03_001E,S1701_C03_001M&for=state:*), [Census summary file](https://www2.census.gov/programs-surveys/acs/summary_file/2024/data/1YRData/acsdt1y2024-b17001.dat) and [Census Reporter](https://api.censusreporter.org/1.0/data/show/acs2024_1yr?table_ids=B17001&geo_ids=040%7C01000US,01000US).

The attempted years are candidates. The latest common releases, publication dates, revisions, redistribution terms, source schemas, denominator coverage, suppression and poverty estimates remain unverified. Tests use synthetic inputs. Hold publication until the agency files and arithmetic are checked. This delivery contains only the importer, tests and instructions.

## Reproduce from local files

Use Python 3.10 or later. From the repository root, run `python3 -B -m unittest discover -s tests -p test_profiles.py`.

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
- The 20 broad NAICS sectors include combined manufacturing, retail and transportation sectors. Blank, absent or disclosure-flagged counts have null shares. Missing US counts also prevent a gap. The two missing lists expose coverage separately. Use the published national denominator and counts directly.
- Each share is 100 times sector jobs divided by private jobs. Subtract the US share in percentage points. Among comparable sectors with an exact local share of at least 5%, select the largest strictly positive gap. Ties favor the lowest code. With no qualifying gap, report the largest disclosed local sector with the same tie rule and disclose coverage. No local sectors or a US profile yields a null observation. Selection uses exact fractions before conversion to JSON numbers.
- ACS S1701_C03_001E measures the percent of people below the poverty level in the population for whom poverty status is determined, over the past 12 months. S1701_C03_001M gives the 90% margin in percentage points. Missing or out-of-range pairs are null. Show both estimates and margins, flag overlapping or touching intervals as inconclusive and avoid claims of statistical significance from this descriptive comparison. The ACS period is independent of the QCEW year.
