# State GDP · December 23, 2026 release

The [BEA release](https://www.bea.gov/news/2026/gdp-third-estimate-industries-corporate-profits-state-gdp-and-state-personal-income-3rd) covers Q3 2026. The [regional archive](https://apps.bea.gov/regional/zip/SQGDP.zip) rolls forward. The copy retrieved December 29 had SHA-256 `198f8cabbd1bf40ed0cf49176599797de7765f47167d02144230335498e91a24`.

[Observations](2026-12-23/observations.csv) preserve the published values for the 50 states and DC.

| Table | Series | Use |
| --- | --- | --- |
| SQGDP1 | Line 1, all industries, millions of chained 2017 dollars | Compare Q3 2026 to Q3 2025 and express the change as a percentage. |
| SQGDP2 | Line 1 and the 20 sector rows, millions of current dollars | Show economic size and divide each sector's value added by all-industry GDP for the same state and quarter. |

The levels are seasonally adjusted annual rates. The real growth calculation compares two quarters one year apart. For industry shares, the annual-rate scale applies to both numerator and denominator. Restrict ranking to the published sectors and exclude broader aggregates and subsectors. Rank the disclosed figures before rounding and retain the count of BEA `(D)` flags.

Reproduce the compact [app data](2026-12-23/summary.json) offline from the repository root.

```sh
python3 -B scripts/state_gdp.py | diff -u data/state-gdp/2026-12-23/summary.json -
python3 -B scripts/state_gdp.py --industries | diff -u data/state-gdp/2026-12-23/industry-breakdown.json -
```

Together, the summary and [industry breakdown](2026-12-23/industry-breakdown.json) cover all 20 sectors for each place. The breakdown supplies the shares after the three largest disclosed sectors and names the sectors withheld by BEA. A published zero stays a numeric share.

With a saved copy of the original archive, verify the extract against the source rows.

```sh
python3 -B scripts/state_gdp.py --extract /path/to/SQGDP.zip | diff -u data/state-gdp/2026-12-23/observations.csv -
```

## Real GDP history

[Historical observations](2026-12-23/real-history.csv) contain SQGDP1 line 1 for Q3 2019 through Q3 2026. The [profile chart](2026-12-23/growth-history.json) shows seven year-over-year changes, from Q3 2020 through Q3 2026. All historical figures come from the same December 23 release. Each change uses the unrounded levels one year apart and rounds once to one decimal place. The shared chart scale rounds the largest absolute displayed change up to a multiple of two percentage points.

```sh
python3 -B scripts/state_gdp.py --history | diff -u data/state-gdp/2026-12-23/growth-history.json -
python3 -B scripts/state_gdp.py --history --extract /path/to/SQGDP.zip | diff -u data/state-gdp/2026-12-23/real-history.csv -
```
