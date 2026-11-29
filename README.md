# Econ Atlas

A living map of the economy that anyone can explore, click and ask about. It looks like a modern strategy game, but every number is real. (Working name.)

- Plans (versioned): [docs/plans/README.md](docs/plans/README.md) · current: [001 Prototype](docs/plans/active/001_prototype.plan.md)
- Product vision: [docs/product/vision.md](docs/product/vision.md)
- Design direction and mocks: [docs/design/README.md](docs/design/README.md)

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000
```

The guide (the ask box) needs an Anthropic API key. Copy `.env.example` to `.env.local` and fill in `ANTHROPIC_API_KEY`. Everything else works without it.

Checks: `pnpm lint` and `pnpm typecheck`.

## Data

All figures come from JSON files in [`data/`](data), downloaded straight from the agencies (no FRED, no API keys). Each file records its source URL, publish or download date, and as-of period.

| File | Source | What |
| --- | --- | --- |
| `bea-state-gdp.json` | BEA SQGDP bulk download | Real GDP growth (year over year) and GDP by industry, by state, latest quarter |
| `bls-state-jobs.json` | BLS public API v2 (keyless) | Unemployment rate (LAUS) and nonfarm jobs (CES), by state, monthly, about ten years |
| `bea-io-sector.json` | BEA input-output tables | Industry-by-industry total requirements (15 sectors) and industry output, latest year |

Refresh everything with `pnpm data` (or `pnpm data gdp`, `pnpm data jobs`, `pnpm data io`). The script is [`scripts/refresh-data.ts`](scripts/refresh-data.ts).
