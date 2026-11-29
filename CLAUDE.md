# Econ Atlas: working rules

## Plans

- Read [docs/plans/README.md](docs/plans/README.md) and the active plan before building anything.
- New or changed plans follow docs/plans/README.md: numbered, with a status header and a changelog line. Propose them in a PR and wait for Jordan's approval before building.

## Product and design

- Read [docs/product/vision.md](docs/product/vision.md) before product decisions and [docs/design/README.md](docs/design/README.md) before design decisions.
- Match the chosen mocks: `docs/design/mocks/AskHome.html` (Home) and `docs/design/mocks/CommandMap.html` (Map).

## Data

- Never make up economic data. Every figure comes from `/data`, with its source and date.

## Workflow

- Work on feature branches. Open PRs with a screenshot for anything visible. Jordan merges.
- No new services or accounts without asking Jordan.
- Run lint and typecheck before calling work done.
