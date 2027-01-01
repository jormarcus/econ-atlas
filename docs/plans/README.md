# Plans

Versioned build plans for Econ Atlas. The product thinking behind them is in [../product/vision.md](../product/vision.md), and the design direction is in [../design/README.md](../design/README.md).

## How plans work

- **One file per plan:** `active/NNN_short-slug.plan.md`, numbered in the order they were created.
- **Every plan starts with a header:** status (Draft, Active, Done or Superseded), created and updated dates, what it supersedes, and a changelog.
- **Small change:** edit the plan, bump **Updated** and add a changelog line, such as `2026-12-03 · v2 · Dropped the Prices layer from the prototype`.
- **Change of direction:** write a new plan with the next number. Set the old one to Superseded, with a link to the new one.
- **Finished or superseded plans** move to `archive/` with their final status. Plans are never deleted.
- **Review before building:** an agent proposes a new or changed plan in a pull request, and Jordan approves it before implementation starts.
- **Git history** keeps every version of every plan.

## Index

| # | Plan | Status | Updated |
| --- | --- | --- | --- |
| 006 | [Spending history](active/006_spending-history.plan.md) | Draft | 2027-01-01 |
| 005 | [US overview](active/005_us-overview.plan.md) | Active | 2026-12-28 |
| 004 | [State comparison](archive/004_state-comparison.plan.md) | Superseded | 2026-12-28 |
| 003 | [From a headline to a place](archive/003_discovery.plan.md) | Superseded | 2026-12-28 |
| 002 | [3D Atlas](archive/002_3d-atlas.plan.md) | Superseded | 2026-12-28 |
| 001 | [Prototype](archive/001_prototype.plan.md) | Superseded | 2026-12-26 |

## Delivery queue · 2026-12-28

Jordan chose the US overview. Jordan approved [Plan 005](active/005_us-overview.plan.md) for implementation. Start with the national summary, map and state profiles together. Verify GDP, prices and pay next, then expand initiative coverage. Pause comparison expansion.

### Proposed addition · awaiting approval

[Plan 006](active/006_spending-history.plan.md) adds federal spending history first, then state spending after coverage checks. Plan 005 remains active.

### Previous queue · Plan 004

See the [task register](004-delivery.md) for dependencies, verification and open work.

[Plan 004](archive/004_state-comparison.plan.md) defined the previous scope. [Owner decisions](../product/decisions.md) govern acceptance and [snapshot notes](../../data/README.md) govern coverage.

1. **First edition · merged in [PR #4](https://github.com/jormarcus/econ-atlas/pull/4).** All states, DC and US, five topics, local search, rankings, two milestones and shareable detail links. The [second edition](https://github.com/jormarcus/econ-atlas/pull/8) is now the default, with the same opening pair. Browser checks cover phone and desktop layouts. Reader observations and physical-device checks are optional.
2. **Publication readiness · data engineering and research.** Confirm latest comparable agency vintages, publication dates and redistribution terms. Add release checks and revision storage before scheduling refreshes. Keep the dated build available on failure. Refresh payroll monthly and annual series on release. Verify both LAUS endpoints before publishing unemployment change. Review historical initiatives quarterly and open cases monthly and at milestones.
3. **Profile depth · research, data and frontend.** Verify a common QCEW year and private-job denominators, then add industry counts and specialization, poverty context and relevant follow-ups. Review a delayed or scaled-back initiative with sources for revisions and spending. Evaluate California high-speed rail by segment. Test interpretation before broadening coverage.
4. **Map and accessibility · map and QA.** Validate seams, small targets, touch and label collisions in supported browser tests, with physical devices optional. The 51 tested anchor points do not certify boundaries. Keep the original render, selectors and keyboard paths. Require parity before any renderer replacement.
5. **Learning · owner, search and backend.** Use observed tasks first. Before any shared measurement, obtain founder approval and pass synthetic tests for Plan 004's five counters, opt-in, opt-out, retry attribution, suppression and expiry. No raw queries, pairs or visitor tracking. Keep project and metric interest in observed studies unless separately approved.

Later proposals need plan review. Group expansion around purchasing power and taxes, public finances and services, migration and housing development, wages and industry, energy and transport, and project histories. Require comparable series before adding international coverage. Keep PR #1 as a source of checked data patterns. Its GDP shares cannot answer employment questions.
