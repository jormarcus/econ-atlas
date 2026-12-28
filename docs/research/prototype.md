# What we can test with the existing prototype

2026-12-27 · [Plan 003](../plans/archive/003_discovery.plan.md) · [Snapshot reviewed](https://github.com/jormarcus/econ-atlas/tree/6fc5870b9a64e77031c7056fcedaba50a9eec14f)

The approved planning branch at `55ff4b4` contains documentation and mock files. [PR #1](https://github.com/jormarcus/econ-atlas/pull/1) contains the application and data. This is a source and data review, without a live model call, phone benchmark or user study. Lint and typecheck passed on an isolated copy of the prototype. Neither checks economic interpretation.

## A rehearsal requiring no new series

**Where did the most jobs appear, and where did jobs grow fastest?** Use a fixed historical window. In these estimates Texas gained the most payroll jobs and Idaho grew fastest in percentage terms among the 50 states and DC. A second tap changes the start date. Watch what happens to the apparent leader.

| Place | Feb 2020 to Oct 2026, net jobs | Change from Feb 2020 | Oct 2025 to Oct 2026, net jobs | Change from Oct 2025 |
| --- | ---: | ---: | ---: | ---: |
| Texas | +1,542,400 | +11.9% | +203,300 | +1.4% |
| Idaho | +116,700 | +15.1% | +11,000 | +1.3% |
| US | +7,000,000 | +4.6% | +885,000 | +0.6% |

Calculated from [the prototype's BLS file](https://github.com/jormarcus/econ-atlas/blob/6fc5870b9a64e77031c7056fcedaba50a9eec14f/data/bls-state-jobs.json), [CES nonfarm payrolls](https://www.bls.gov/sae/), seasonally adjusted, downloaded 2026-11-29. Use the named months in each place's jobs series. Subtract start from end and multiply by 1,000 for jobs. Divide the unscaled difference by start and multiply by 100 for percent. Compare unrounded estimates, exclude the US from the state ranking and use its own published series for the benchmark. Both endpoints were present across all 52 series. The short window is deliberately close. Avoid calling small differences significant, check uncertainty and preserve the vintage if subsequent releases revise them.

Open with Texas and Idaho labeled. Switch from totals to rates, then switch dates without replacing either state. Ask “Would the same headline work for the last year?” A common baseline around the pandemic teaches more than a generic moving timeline. Payrolls count jobs, and the net change doesn't measure gross hiring, population-adjusted opportunity or well-being. This is a separate national story. It cannot stand in for the number of manufacturing jobs in Kokomo.

## Reuse selectively

| Inspect on the prototype branch | Implication before reuse |
| --- | --- |
| `scripts/refresh-data.ts`, `src/lib/data.ts`, `src/lib/queries.ts` | Keep agency files, checked queries and formatting. Sector shares are rounded during import. Never reconstruct exact dollar totals by multiplying them back. Join by explicit dates and reject gaps before using index-based changes. |
| `data/bea-state-gdp.json`, SQGDP2, 2026 Q2, updated 2026-09-30 | Manufacturing line 12 is absent in AK, DC, HI, LA, MD and WY in this file. Check the upstream reason. `sectorShare` starts at zero when the mix exists, so no matching lines can yield a false zero. For a composite, partial matches can understate the total. Test absent, partial and real zero separately. Thread inputs also coalesce missing shares to zero. |
| `src/components/MapApp.tsx`, `src/components/UsMap.tsx` | Preserve the idea of state selection and linked answers. The industry caption interprets GDP share as paychecks. Correct the concept before reusing text. The compare action currently chooses jobs growth or GDP growth, so test that every future comparison preserves the visible measure. |
| `src/lib/insights.ts` | Record, streak and turn are useful candidates for editorial review. A payroll streak measures net gains. Avoid calling it a hiring streak. State the series start, screen revisions and compare against the US. |
| `src/lib/answer.ts`, `src/app/api/guide/route.ts` | Validate the relationship between facts as well as placeholders. See [guide audit](learning.md). |
| `src/lib/thread.ts`, `data/bea-io-sector.json` | Keep for later study. Document the final-demand shock, units and national scope. Verify against a worked example, check missing inputs and do not invert a total requirements matrix a second time. |

The next decision about PR #1 is which tested foundations to carry forward. A wholesale merge would also carry screens and assumptions from 001. It is unnecessary for discussing the next mock.
