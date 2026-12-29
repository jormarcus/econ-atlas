# Plan 004 delivery register

[Approved scope](archive/004_state-comparison.plan.md) · [Owner decisions](../product/decisions.md) · [Queue](README.md)

**Default edition · r2.** [PR #8](https://github.com/jormarcus/econ-atlas/pull/8) merged the second December edition, and Jordan chose it as the default on 2026-12-28. See the [edition links](../../README.md#december-2026-editions). No deployment or shared measurement has been authorized.

Base `4bfe65d` includes the merged first edition. [PR #6](https://github.com/jormarcus/econ-atlas/pull/6) merged A–E at `a89a8e1` without changing the displayed edition. Track implementation separately from publication. A tested importer can land while a measure stays withheld. Record the reviewed revision and outstanding evidence here when each task changes hands.

| Task | Status | Evidence required to close |
| --- | --- | --- |
| A · Publication checks | Implemented · `10ec7fc`, `2c0f350` | Reject inconsistent periods, units, coverage and invalid values. Reproduce arithmetic, preserve revisions and demonstrate recovery after failure. |
| B · Labor | Verified · `867b364` and 418 API matches | Verify comparable BLS endpoints and units for all states, DC and the US. Include zero, declines and revisions. Require both LAUS endpoints before showing percentage-point change. |
| C · Industry and poverty | Rebuilt · `8684bc1`, candidate inputs verified | Verify QCEW common year and private denominators, suppressed cells, 5% threshold, tie and fallback. Check ACS poverty universe and uncertainty. |
| D · Map | [Audited](../research/map-coverage.md) · `f4c5575`, fixes in H | Test seams, target overlap and small states against the frosted artwork. Separate reproducible defects from unverified borders. |
| E · California rail | [Research complete](../research/california-rail.md) · `8c87019`, [second reading](../research/california-rail.md) complete at `18736db`. Hold publication pending direct local source extracts | Reconstruct segment scope, dates, revisions, funding, spending and verified events from dated sources. Require a second reading and estimate upkeep before publication. |
| F · Release review | [2025 ACS replay passed](../../data/2026-12-r2/README.md) · 832 fields matched. [Profile terms cleared](../research/profile-release.md) | Check agency release dates, latest common periods, rights, national estimates and revision policy. Verify each label, source note and edition link against the data before scheduling refreshes. |
| G · Profiles and trends | Integrated at `4811b73` · [edition links](../../README.md#december-2026-editions) | Show counts and shares, profile poverty context, payroll and supported unemployment changes. Preserve the question, dated links and missing-value alternatives. Check interpretation before expansion. |
| H · Accessibility | [Map follow-up](../research/map-followup.md) at `91f5a33` plus `5f4a491` · both mobile opening sweeps passed. Borders remain approximate | Recheck reported defects in mobile browser tests, including DC and neighboring states. Test keyboard, enlarged text and selectors. Preserve approved artwork and provide desktop and phone captures for visible changes. |
| I · Reader study | Optional | No observations. See the [optional protocol](../product/reader-study.md) if research resumes. |
| J · Independent QA | Data review at `4ca9d4b` led to school header fix `f1023db`. Cloud QA at `d91b431` passed 16 TypeScript and 25 Python tests, data checks and build. [r2 browser review](../research/r2-browser.md) and independent integrated checks below | Review a pinned revision read-only. Run cloud tests and build, check arithmetic, ties, missing values, ranks, search privacy and link restoration. Record any untested gates. |
| K · Learning | [Synthetic checks](../research/learning-checks.md) only | No production counters. Shared collection requires separate approval and end-to-end privacy verification. |


## Integrated review

At `4811b73`, all 38 TypeScript and 29 Python tests passed in Cloud. Both edition checks and the Next.js production build passed. Independent QA reproduced 624 Census values and margins and 208 November endpoints. It checked all 52 poverty estimates and margins, all 51 industry selections, 59 edition-specific rankings and 198,900 link round trips. The original and candidate openings showed $720 and $686 respectively.

At `677ffb5`, [mobile follow-up](https://github.com/jormarcus/econ-atlas/blob/cfc237b2f32e19b8bc02e8f58b1e947388761c36/docs/research/r2-final.md) verified all 98 opening-map taps at 320 and 390 pixels. Both text sizes passed the Michigan and Massachusetts checks at 320, 380, 381, 390, 600 and 850 pixels. The profile used the full panel width. At `9f0244a`, the selected industry explanation gained a restorable URL and November labor sources gained a dated download.

## Candidate handoff

**Technical checks passed. Default since 2026-12-28.** The [production layout check](../research/r2-layout.md) at `27e94b2` covered 24 views and six captures. The 28 focused tests, lint, typecheck and production build passed. Back and Forward restored the industry explanation. The downloaded labor extract matched the checked-in file.

At `6ec8688` the enlarged DC badge moved away from RI. All eight map tests and 80 targeted Chromium taps passed across both editions, 320 and 390 pixels, normal and doubled text. Both orders of DC and RI swapped on the first dot and preserved the pair on the second. Badge presses preserved the pair. Massachusetts and Michigan replaced Indiana on the opening map. Local lint, typecheck and diff checks passed. These results cover the named cases in Chromium. Artwork boundaries remain approximate.

The original edition stays available through its dated links. The rail evidence hold and separate approval for shared measurement remain in place. Reader and device studies are optional.
