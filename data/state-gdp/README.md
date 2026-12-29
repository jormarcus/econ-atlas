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
```

With a saved copy of the original archive, verify the extract against the source rows.

```sh
python3 -B scripts/state_gdp.py --extract /path/to/SQGDP.zip | diff -u data/state-gdp/2026-12-23/observations.csv -
```
