# Econ Atlas

A living map of the economy that anyone can explore, click and ask about. It looks like a modern strategy game, but every number is real. (Working name.)

- [Product decisions and ownership](docs/product/decisions.md) · [State comparison](docs/plans/active/004_state-comparison.plan.md)
- Plans (versioned): [docs/plans/README.md](docs/plans/README.md) · current: [004 State comparison](docs/plans/active/004_state-comparison.plan.md)
- Product vision: [docs/product/vision.md](docs/product/vision.md)
- Design direction and mocks: [docs/design/README.md](docs/design/README.md)
- Research · [003 From a headline to a place — research and proposed mock sequence](docs/plans/archive/003_discovery.plan.md)

## Run the comparison

Use Node 22 or 24 and pnpm 10. Run `pnpm install --frozen-lockfile` then `pnpm dev`. The December 2026 edition runs from checked-in data and local images without keys. Try “Ohio vs Michigan rent”, “Indiana” or “Lynnwood Link”. Share the URL to reopen a comparison.

Run `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm build` before review. See [snapshot notes](data/README.md) for sources and coverage.
