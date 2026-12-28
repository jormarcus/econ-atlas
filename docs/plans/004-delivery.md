# Plan 004 delivery register

[Approved scope](active/004_state-comparison.plan.md) · [Owner decisions](../product/decisions.md) · [Queue](README.md)

Base `4bfe65d` includes the merged first edition. [PR #6](https://github.com/jormarcus/econ-atlas/pull/6) merged A–E at `a89a8e1` without changing the displayed edition. Track implementation separately from publication. A tested importer can land while a measure stays withheld. Record the reviewed revision and outstanding evidence here when each task changes hands.

| Task | Status | Evidence required to close |
| --- | --- | --- |
| A · Publication checks | Implemented · `10ec7fc`, `2c0f350` | Reject inconsistent periods, units, coverage and invalid values. Reproduce arithmetic, preserve revisions and demonstrate recovery after failure. |
| B · Labor | Verified · `867b364` and 418 API matches | Verify comparable BLS endpoints and units for all states, DC and the US. Include zero, declines and revisions. Require both LAUS endpoints before showing percentage-point change. |
| C · Industry and poverty | Rebuilt · `8684bc1`, publication held for F | Verify QCEW common year and private denominators, suppressed cells, 5% threshold, tie and fallback. Check ACS poverty universe and uncertainty. |
| D · Map | [Audited](../research/map-coverage.md) · `f4c5575`, fixes in H | Test seams, target overlap and small states against the frosted artwork. Separate reproducible defects from unverified borders. |
| E · California rail | [Research complete](../research/california-rail.md) · `8c87019`, second reading pending | Reconstruct segment scope, dates, revisions, funding, spending and verified events from dated sources. Require a second reading and estimate upkeep before publication. |
| F · Release review | [Held](../research/comparison-release-review.md) · migrate ACS to 2025 and confirm terms | Check agency release dates, latest common periods, rights, national estimates and revision policy. Verify each label, source note and edition link against the data before scheduling refreshes. |
| G · Profiles and trends | November labor ready for edition work. Profiles await F | Show counts and shares, profile poverty context, payroll and supported unemployment changes. Preserve the question, dated links and missing-value alternatives. Check interpretation before expansion. |
| H · Accessibility | [Badge fix](../research/pin-regression.md) at `85ca6b9` passed Chromium after reverting `932c4eb`. Open issues include a 390px Massachusetts tap selecting Connecticut, labels covering RI at doubled text, polygon gaps and other browsers | Recheck reported defects on physical phones, including DC and neighboring states. Test keyboard, enlarged text and selectors. Preserve approved artwork and provide desktop and phone captures for visible changes. |
| I · Reader study | Open | Follow the protocol below. Review by 2027-01-25. |
| J · Independent QA | Data review at `4ca9d4b` led to school header fix `f1023db`. Cloud QA at `d91b431` passed 16 TypeScript and 25 Python tests, data checks and build. Keep browser and reader checks open | Review a pinned revision read-only. Run cloud tests and build, check arithmetic, ties, missing values, ranks, search privacy and link restoration. Record any untested gates. |

## Reader protocol

Use the same dated opening for five readers. Without naming the distinction, ask “What do those two rent figures tell you about living in these states?” Then ask the reader to replace one state with a place of their choice. Give no navigation hints. Count a pass only if that reader explains both monthly gross rent and the share of income spent on rent and changes a state unaided.

Across sessions include a small phone, desktop, adjacent small states, DC, a near tie and an unavailable value. Ask what the evidence supports. For profile additions check whether readers distinguish job counts from shares. For projects ask what happened and what remains unknown.

Record only aggregate task counts, device coverage and recurring misunderstandings. No names, queries or place pairs. Report the denominator even when incomplete. Require at least four of five passes and revise wording for repeated confusion. Automated runs do not count as reader observations.
