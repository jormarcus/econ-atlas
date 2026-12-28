# December 2026 snapshot

The app reads these files at build time. No runtime data services or analytics are required.

- `comparison.json` contains 50 states, DC and national values. Run `pnpm data` to check the pinned edition offline. Use `pnpm data --download "$inputs" "$store"` with a new external input directory and an external revision store for a [staged refresh](release.md). Inspect source revisions and check periods before committing. The script pins the years, so a new edition also requires updating the script, UI periods, links and tests.
- Census Reporter provides 2024 ACS one-year tables. B19013, B25064, B25071, B25077 and B25103 use column 001 and its published 90% margin of error. Overlapping intervals trigger a conservative caution. Homeownership uses B25003 column 002 divided by 001. Degree attainment uses B15003 columns 022–025 divided by 001. Those two shares are descriptive estimates without calculated margins.
- Census FY 2024 school finance table 8 supplies current spending, instruction and support per pupil in columns C, F and I. BEA SARPP line 1 measures relative prices. SAPCE2 lines 1, 9, 15, 16, 17, 11, 10 and 18 supply dollar amounts per person. Changes compare 2025 with 2024 in current dollars.
- `labor.json` is an extract of the repository's BLS snapshot from prototype commit 6fc5870, limited to October 2025 and October 2026. Convert payroll differences from thousands to jobs. The snapshot lacks October 2025 unemployment, so that change is withheld. Labor refresh is separate.
- `projects.json` records historical milestones, sources and review dates. Illustrations and the original frosted PNG come from Jordan's approved Compare mock. The map uses illustrative colors and approximate hand-drawn controls in `src/regions.json`. The first pair anchors the label and the rest trace the polygon in image coordinates. Selectors provide precise access to small states and DC.

Search matches locally. Only selected measure IDs and timestamps are eligible for suggestion history. The browser limits the list to 30, drops entries older than 30 days on access and supports clearing it. No query or event is sent to a collector.
