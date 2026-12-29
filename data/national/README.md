# US indicators as of 2026-12-29

[Source rows and release metadata](2026-12-29/sources.json) are the integration team's dated extract. Live table and CSV links roll forward. Use the saved rows to reproduce this edition. From the repository root, run

```sh
python3 -B scripts/national.py | diff -u data/national/2026-12-29/summary.json -
python3 -B -m unittest discover -s tests
```

Each change is 100 × (current − prior) / prior, rounded once to one decimal place. The periods are Q3 2025 to Q3 2026 for output and November 2025 to November 2026 for the monthly series.

- BEA, December 23 third estimate, via St. Louis Fed FRED. GDPC1 measures real GDP in billions of chained dollars. July 1 labels the third quarter. Compare levels four quarters apart without annualizing the change. GDP measures current-dollar size in billions. Divide by 1,000 for trillions. Both series are seasonally adjusted annual rates and subject to subsequent revisions.
- BLS, December 10 CPI Table 1, CUUR0000SA0. All items for all urban consumers, US city average, 1982–84 = 100, unadjusted. Generally unrevised except for corrections.
- BLS, December 4 Employment Situation Table B-3, CES0500000003. Average hourly earnings of all employees on total private nonfarm payrolls, seasonally adjusted current dollars. November 2026 is preliminary. Employment mix can affect the average. No purchasing-power estimate is derived.

The verifier pins all bytes including dates, series, flags and units, and checks periods and positive finite levels. On failure retain the verified edition. Stage revisions in a new dated directory and review both endpoints, coverage, release status and usage terms before changing the pin or app imports. The supplied GDP observations came via FRED. Confirm redistribution terms or verify direct BEA replacements before publication per the [project vision](../../docs/product/vision.md). This offline reproduction does not check live revisions or rights.
