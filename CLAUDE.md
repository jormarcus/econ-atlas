# Econ Atlas: working rules

@AGENTS.md

## Product ownership

Use the [product owner role](.codex/agents/product_owner.toml) and [decision record](docs/product/decisions.md) for product decisions. Jordan chose a US overview leading to state profiles. Comparison is optional. Check Plan 005 approval before building.

## Plans

- Read [docs/plans/README.md](docs/plans/README.md) and the active plan before building anything.
- New or changed plans follow docs/plans/README.md: numbered, with a status header and a changelog line. Propose them in a PR and wait for Jordan's approval before building.

## Product and design

- Read [docs/product/vision.md](docs/product/vision.md) before product decisions and [docs/design/README.md](docs/design/README.md) before design decisions.
- The look is not finalized. Follow the design rules in the active plan, and do not treat any mock as the approved look until the plan says Jordan picked one.

## Data

- Never make up economic data. Every figure comes from `/data`, with its source and date.

## Workflow

- Work on feature branches. Open PRs with a screenshot for anything visible. Jordan merges.
- No new services or accounts without asking Jordan.
- Run lint and typecheck before calling work done.
