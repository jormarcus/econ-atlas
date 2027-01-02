# State government spending · fiscal 2023

The source is the U.S. Census Bureau [Annual Survey of State Government Finances, Table 1](https://www2.census.gov/programs-surveys/state/tables/2023/2023%20ASFIN%20State%20Totals.xlsx), [released March 27, 2025](https://www.census.gov/newsroom/press-releases/2025/state-government-finance-data.html), revised September 16, 2025 per row 91, retrieved January 1, 2027. This first edition uses the revised workbook for all 50 states. The [2024 release](https://www.census.gov/data/tables/2024/econ/state/historical-tables.html) points to data.census.gov. An equivalent 2024 workbook was unavailable at the same Census archive path. No cross-year comparison is implied.

The public-record figures are in thousands of current US dollars for each state's fiscal year. Reporting periods can differ. Census supplies the original data. Econ Atlas groups the remainder and computes shares. State general expenditure includes aid to local governments and spending financed through federal grants. It excludes utility, liquor store and insurance trust expenditure. Local spending is outside this measure. Do not combine these figures with federal outlays. DC is absent from this table.

## Saved inputs and display order

Each `sourceRows` entry in [states.json](states.json) holds one column from B through AZ in the workbook. US is a check on the 50 states, never the federal government. Read each array in this order.

| Rows | Meaning |
| --- | --- |
| 61, 62, 63 | General expenditure, its intergovernmental portion and its direct portion |
| 66, 67, 70, 69, 68, 73 | Education, public welfare, highways, health, hospitals, correction |
| 72, 74, 75, 76, 78, 79 | Police protection, natural resources, parks and recreation, governmental administration, interest on general debt, other and unallocable |

Each `states` array holds row 61, the six named functions, then the sum of the final six rows. Divide each displayed function by row 61 for shares. The source's public welfare category is broader than Medicaid.

## Reproduction

Run `python3 scripts/state_spending.py` to check the saved columns offline. To rebuild, download Table 1 and run `python3 scripts/state_spending.py /path/to/workbook.xlsx`. The importer requires the pinned SHA-256 before using the source's fixed column order. It checks the twelve functions and the two expenditure types separately against each general total, and all fifteen state sums against the published US column. All reconcile exactly. It rejects missing amounts and accepts numeric zero.

For a revision, keep this edition, review the release notes, labels, units, coverage and order before pinning a new digest, and record changes by state and row in a new dated edition. Do not publish failed checks.
