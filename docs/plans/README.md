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
| 004 | [State comparison](active/004_state-comparison.plan.md) | Draft for review | 2026-12-27 |
| 003 | [From a headline to a place](active/003_discovery.plan.md) | Draft for discussion | 2026-12-27 |
| 002 | [3D Atlas](active/002_3d-atlas.plan.md) | Active, design not finalized | 2026-12-27 |
| 001 | [Prototype](archive/001_prototype.plan.md) | Superseded | 2026-12-26 |
