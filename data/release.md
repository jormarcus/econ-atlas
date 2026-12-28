# Comparison release checks

The December 2026 comparison was retrieved on **2026-12-28**. Its SHA-256 is
`563af0d813a64668f657e07a5da46dffebac8f4cb27dffb5b8eada099fda775c`.
The [manifest](comparison-manifest.json) records the source URLs, series,
units and periods for every field. The checker uses a fixed contract in
[release.py](../scripts/release.py) so editing the manifest alongside the
data cannot silently change the approved edition.

## Check the local edition

From the repository root, use Python 3.9+ on a POSIX filesystem. The
scripts use the standard library and work offline. Running `pnpm data`
without arguments now performs the same check as the first command below.

```sh
python3 -B scripts/release.py check
python3 -B -m unittest discover -s tests -p test_release.py
```

The check covers 50 states, DC and the national reference, with 32
numeric fields per place. It checks exact names and codes, missing or
duplicate fields, source metadata, dates, finite values, percentages,
whole-dollar school and consumption amounts, component totals and the
US price index. The digest detects any byte change to the approved file.
A valid digest confirms identity with the reviewed extract. Agency
verification requires the underlying source files.

## Stage a refresh

Keep the input files and revision store outside the checkout. Supply
the actual common download date. These commands use shell variables
`inputs`, `store` and `retrieved` set by the reviewer.

```sh
# Fetch into a new directory with curl, or replay existing inputs below.
python3 -B scripts/snapshot.py --download "$inputs" "$store"
# Offline replay
python3 -B scripts/snapshot.py "$inputs" "$store" --retrieved "$retrieved"
```

Alternatively, stage an existing local pair from a directory containing
`comparison.json` and `comparison-manifest.json`. The candidate manifest
must describe the same edition and match the candidate's date and exact
bytes. This path checks declared provenance. Use the raw inputs to verify
the extraction.

```sh
python3 -B scripts/release.py stage "$candidate" "$store"
```

Both commands print the path to a read-only directory named by the
candidate digest. It contains the candidate pair, the approved bytes
in `previous.json` and `changes.json` with both digests and every changed
place, field, period and before and after value. Each run compares with
the approved edition. A date or formatting change alone yields an empty
value diff. Repeating an identical run verifies the stored files.
A collision or damaged revision stops the run.

The store uses an exclusive directory lock and a single rename within
the same filesystem. Validation, write or rename failure leaves completed
revisions intact. The scripts remove failed temporary directories on
handled errors. An interrupted process can leave a hidden `.pending-*`
directory. Review only complete digest directories. Read-only permissions
protect against accidental edits. Storage administrators can still alter
files. The checkout remains the rollback source throughout review.

## Sources and limitations

Use the exact endpoints in the manifest. Preserve the original downloads
and release notices with the review evidence.

- **2024 ACS one-year** via [Census Reporter](https://censusreporter.org/).
  Save each response as its table ID plus `.json` for B19013, B25064,
  B25071, B25077, B25103, B25003 and B15003. The first five use column
  001 and its 90% margin of error. Gross rent includes tenant-paid
  utilities. Rent burden comes directly from B25071. Homeownership and
  degree attainment use the ratios in the manifest, without calculated
  margins. Check the release ID, table and geography against the extract.
- **BEA regional prices and consumption** use `SARPP.zip` and
  `SAPCE.zip`. SARPP line 1 is the 2025 price index with US = 100.
  SAPCE2 supplies current dollars per person for 2025 and 2024. Changes
  include price effects. The builder checks table, line, unit, geography
  and year columns and uses the agency national row.
- **Census school finance** uses `elsec24_sumtables.xlsx`, FY 2024
  table 8, worksheet 9. Columns C, F and I give current, instruction
  and support spending per pupil, rounded to dollars. Confirm the
  workbook headings and column layout before accepting revisions.
- **Geography** uses [Census state codes](https://www2.census.gov/geo/docs/reference/state.txt).
  The US reference is separate from state rankings. Labor and project
  evidence follow the separate process in [the snapshot notes](README.md).

The repository contains the comparison extract without the original
downloads. The retrieval date records the extract date. The [release review](../docs/research/comparison-release-review.md) records a byte-for-byte rebuild and a newer ACS release. Before publication, confirm vintages, dates and redistribution terms
against agency notices and Census Reporter terms, review each revision
against its source and hold conflicting or missing rows. A new period
requires coordinated review of the script, manifest, display labels,
edition links and tests. Staging alone grants no publication approval.
