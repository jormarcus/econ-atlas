# US indicators as of 2026-12-29

[Source rows and release metadata](2026-12-29/sources.json) are the integration team's dated extract. Live table and data links roll forward. Use the saved rows to reproduce this edition. From the repository root, run

```sh
python3 -B scripts/national.py | diff -u data/national/2026-12-29/summary.json -
python3 -B -m unittest discover -s tests
```

Each change is 100 × (current − prior) / prior, rounded once to one decimal place. The periods are Q3 2025 to Q3 2026 for output and November 2025 to November 2026 for the monthly series.

- BEA, December 23 third estimate, from [BEA quarterly data](https://apps.bea.gov/national/Release/TXT/NipaDataQ.txt). Filter A191RX (real) and A191RC (current dollars) to 2025Q3 and 2026Q3. The [series register](https://apps.bea.gov/national/Release/TXT/SeriesRegister.txt) identifies the source units as millions. Divide by 1,000 to store billions, retaining three decimal places. Compare levels four quarters apart without annualizing the change. GDP measures current-dollar size in billions. Divide by 1,000 for trillions. Both series are seasonally adjusted annual rates and subject to subsequent revisions.
- BLS, December 10 CPI Table 1, CUUR0000SA0. All items for all urban consumers, US city average, 1982–84 = 100, unadjusted. Generally unrevised except for corrections.
- BLS, December 4 Employment Situation Table B-3, CES0500000003. Average hourly earnings of all employees on total private nonfarm payrolls, seasonally adjusted current dollars. November 2026 is preliminary. Employment mix can affect the average. No purchasing-power estimate is derived.

The verifier pins all bytes including dates, series, flags and units, and checks periods and positive finite levels. On failure retain the verified edition. Stage revisions in a new dated directory and review both endpoints, coverage, release status and usage terms before changing the pin or app imports.

## US real GDP history

The [history extract](2026-12-29/gdp-history.csv) stores A191RX levels for Q3 2019–2026 in millions of chained 2017 dollars. The BEA quarterly file retrieved on December 29 had SHA-256 `5aefe31ed622502331b8902aaa9002f47a3e8966cee64b9d5668833d16c01e0a`. The [chart](2026-12-29/gdp-history.json) compares adjacent Q3 levels and checks the two latest levels against the saved headline extract before calculating the changes.

```sh
python3 -B scripts/national.py --gdp-history | diff -u data/national/2026-12-29/gdp-history.json -
```
