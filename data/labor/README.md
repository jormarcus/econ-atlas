# BLS labor endpoint verification

The dated extract [2026-12-28.json](2026-12-28.json) preserves the selected columns from the Bureau of Labor Statistics (BLS) November 2026 releases, retrieved December 28, 2026 via web search. The agency updates the linked pages monthly. The local copy retains the reported strings, row labels, year-month headers and preliminary markers (`p`). The release dates below come from the two summaries.

| Geography and measure | Release | Seasonally adjusted column | Unit |
| --- | --- | --- | --- |
| 50 states and DC, payrolls | [December 18, 2026](https://www.bls.gov/news.release/laus.nr0.htm) | [Table 3](https://www.bls.gov/news.release/laus.t03.htm), Total | Thousands of jobs |
| 50 states and DC, unemployment | December 18, 2026 | [Table 1](https://www.bls.gov/news.release/laus.t01.htm), Percent of labor force | Percent |
| US payrolls | [December 4, 2026](https://www.bls.gov/news.release/empsit.nr0.htm) | [Table B-1](https://www.bls.gov/news.release/empsit.t17.htm), Total nonfarm | Thousands of jobs |
| US unemployment | December 4, 2026 | [Table A-1](https://www.bls.gov/news.release/empsit.t01.htm), TOTAL, Unemployment rate | Percent |

State payrolls use [CES State and Area](https://www.bls.gov/sae/) estimates by workplace. They count jobs, including multiple jobs held by one worker. State and DC [LAUS](https://www.bls.gov/lau/) rates measure unemployed residents as a share of the civilian labor force. The national references come directly from national CES and the Current Population Survey. [BLS publication policy](https://www.bls.gov/bls/linksite.htm) permits reuse of these public-domain statistics with attribution.

## Reproduce

Run from the repository root with Python 3.10 or newer.

```sh
python3 -B scripts/labor.py
python3 -B -m unittest discover -s tests -p test_labor.py
```

The report on standard output identifies the [BLS series](https://www.bls.gov/help/hlpforma.htm), source units, endpoint values and flags. It uses the latest exact same-month pair one year apart common to all 52 places for each measure. A missing endpoint can move the entire measure to an earlier complete pair. A missing series or lack of a complete pair stops verification. Payroll differences in thousands are multiplied by 1,000. Rate differences are in percentage points. Decimal arithmetic preserves published precision. These estimates carry sampling uncertainty.

Both measures cover November 2025 to November 2026. November 2026 payrolls are preliminary everywhere. State and DC unemployment rates are preliminary for November 2026. The US rate has no preliminary marker. October 2026 US payrolls also carry a preliminary marker.

The default comparison with [labor.json](../labor.json) uses only overlapping series and months. The October 2026 overlap has 51 changed payroll levels, one changed unemployment rate (Oregon) and one payroll flag change alone (Vermont). The old extract lacks unemployment flags and October 2025 unemployment. The new release tables lack October 2025. The comparison therefore cannot establish revisions to either October 2025 endpoint.

## Refresh and replay

```sh
python3 -B scripts/labor.py --capture data/labor/NEW-DATE.json --previous data/labor/2026-12-28.json
python3 -B scripts/labor.py --input data/labor/NEW-DATE.json --previous data/labor/2026-12-28.json
```

Replace NEW-DATE with a fresh UTC retrieval date. The [BLS API v2](https://www.bls.gov/developers/api_signature_v2.htm) capture requests 104 series in batches of 25 or fewer for the current and two preceding calendar years. It preserves the responses and uses monthly observations and preliminary footnotes. API retrieval dates identify captures. Check release dates against the agency summaries before publication. Keep each vintage for comparison. The script creates a new file only after verification and refuses to overwrite an existing one.

Cloud returned HTTP 403 for the API on December 28, 2026. Verification used the four published tables. The lead independently retrieved all 104 API series for 2025–26 on December 28. All 418 overlapping observations, including preliminary flags, matched the table extract. The API reports missing October 2025 unemployment rates. The table extracts are selected columns, with geography names matched to [comparison.json](../comparison.json). The live application still reads its existing October edition.
