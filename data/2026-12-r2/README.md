# December 2026 comparison candidate · r2

[snapshot.json](snapshot.json) contains only `places`, keyed by the 50 state postal codes, DC and US. US uses national estimates. Each record has the original comparison fields and four November labor endpoints. SHA-256
`2767d1f318085a019b6d610fc3815986025719ddcc1d2bf13666520e450c936c`.

## Verify offline

Run from the repository root with Python 3.10 or newer. The generator checks the dated sources and compares the complete rebuild byte for byte with the committed snapshot.

```sh
python3 -B scripts/edition.py
python3 -B -m unittest discover -s tests -p test_edition.py
```

Use `--inputs DIR` for a copy of the seven extracts. Use `--write` to create a missing r2 snapshot after validation. The script refuses to overwrite an existing file. A failed check leaves both editions intact.

## Download and replay

Choose a fresh directory for the full Census tables. The download verifies both hashes for each table and checks the resulting snapshot. Replay reads the same files offline. A failed download can leave a partial directory. Use a fresh path to retry.

```sh
python3 -B scripts/edition.py --download ../acs-2025-r2
python3 -B scripts/edition.py --replay ../acs-2025-r2
```

The [source manifest](acs/sources.json) records the original URLs, retrieval date and SHA-256 hashes of the downloads and extracts. The generator pins the manifest itself. Extraction keeps the header and the national and state rows in file order with LF endings. A changed agency file requires review as a new vintage.

## Sources and units

U.S. Census Bureau, [2025 American Community Survey one-year detailed tables](https://api.census.gov/data/2025/acs/acs1/groups.html), [released October 29, 2026](https://www.census.gov/programs-surveys/acs/news/data-releases/2025/release.html), retrieved December 28, 2026. The generator checks exact estimate and margin headers, row lengths and geography IDs. It rejects blank or annotated cells, negative sentinels, invalid numbers and inconsistent count totals.

| Field | Table and columns | Measure |
| --- | --- | --- |
| income | B19013 001 | Median household income in 2025 dollars |
| rent | B25064 001 | Median monthly gross rent in dollars, including tenant-paid utilities |
| burden | B25071 001 | Median gross rent as a percentage of household income |
| home | B25077 001 | Median owner-occupied home value in dollars |
| tax | B25103 001 | Median annual real estate taxes paid in dollars |
| owners | B25003 002 / 001 | Owner-occupied share of occupied housing units |
| degree | B15003 sum of 020–023 / 001 | Share of adults 25 and older with at least a bachelor's degree |

The five median fields use the published 90% margins of error in the corresponding `Error` fields. Econ Atlas calculates both shares as percentages without derived margins. The [2025 education categories](https://api.census.gov/data/2025/acs/acs1/groups/B15003.html) determine the degree numerator.

The [original comparison](../comparison.json) and [manifest](../comparison-manifest.json) supply place names, 2025 BEA regional price parities, 2024 and 2025 BEA current-dollar spending per person and Census FY 2024 school spending per pupil. The generator verifies the original digest and schema before copying these fields. The [release review](../../docs/research/comparison-release-review.md) documents outstanding agency file and terms checks.

The [BLS release extract](../labor/2026-12-28.json) was retrieved December 28, 2026. The [labor verification](../labor/README.md) records the December 4 national and December 18 state releases, series, units and preliminary markers. The generator pins the extract and uses [labor.py](../../scripts/labor.py) to require both seasonally adjusted November 2025 (`Prior`) and November 2026 (`Current`) observations for every place.

- `jobsPrior` and `jobsCurrent` are nonfarm payroll levels in thousands of jobs. November 2026 is preliminary everywhere.
- `unemploymentPrior` and `unemploymentCurrent` are rates in percent. November 2026 is preliminary for states and DC. The national rate carries no preliminary marker.

On December 28, the lead replayed all seven complete Census downloads and reproduced this snapshot byte for byte. Independent extraction matched all 832 updated values and margins. Census Summary File, BLS and BEA aggregate figures use agency credits and the [reuse review](../../docs/research/profile-release.md#reuse-and-integration). Econ Atlas calculates homeownership, educational attainment and labor changes. This edition stays in [review](../../docs/plans/004-delivery.md).
