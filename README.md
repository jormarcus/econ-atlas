# Econ Atlas

A living map of the economy that anyone can explore, click and ask about. It looks like a modern strategy game, but every number is real. (Working name.)

- [Product decisions and ownership](docs/product/decisions.md) · [State comparison](docs/plans/archive/004_state-comparison.plan.md)
- Plans (versioned): [docs/plans/README.md](docs/plans/README.md) · active [005 US overview](docs/plans/active/005_us-overview.plan.md)
- Product vision: [docs/product/vision.md](docs/product/vision.md)
- Design direction and mocks: [docs/design/README.md](docs/design/README.md)
- Research · [003 From a headline to a place — research and proposed mock sequence](docs/plans/archive/003_discovery.plan.md)

## Explore the US economy

Use Node 22 or 24 and pnpm 10. Run `pnpm install --frozen-lockfile` then `pnpm dev`. The December 2026 edition runs from checked-in data and local images without keys. Start with national payrolls, unemployment, real GDP, consumer prices and hourly pay before inflation. Search “GDP”, “CPI-U” or “hourly earnings” for US sources. The map starts with payroll job growth. Select Real GDP growth to update the map and state list together. Select a state or DC on the map or in the searchable list to open a profile. Try “Indiana”, “Lynnwood Link” or “Ohio vs Michigan rent”. Choose Compare to add another place to the selected measure.

Run `pnpm test`, `pnpm lint`, `pnpm typecheck` and `pnpm build` before review. See [snapshot notes](data/README.md) for sources and coverage.

## December 2026 editions

The root and undated links open the second December edition, `2026-12-r2`. Links dated `#2026-12/`, such as `#2026-12/WA/IN/Overview/rent`, keep the original values and sources. Append one of these fragments to the running app URL to open a specific view.

| Fragment | Expected result |
| --- | --- |
| `#2026-12-r2/US/profile/Trends/jobs` | National update, annual payroll growth map and state directory |
| `#2026-12-r2/US/profile/Trends/jobs?map=unemployment` | Explore November 2026 unemployment rates and open a state's rate in Trends. |
| `#2026-12-r2/US/profile/Trends/jobs?map=gdp` | Real GDP map, national growth rate and number of states with gains or declines from Q3 2025 to Q3 2026 |
| `#2026-12-r2/US/profile/Trends/jobs?map=gdp&year=2020` | Explore a historical GDP year on the map. Selecting a state opens that year in its GDP history. |
| `#2026-12-r2/US/profile/Trends/jobs?map=industry&sector=31-33` | See manufacturing's share of state GDP for Q3 2026. Choose any of the 20 BEA sectors. |
| `#2026-12-r2/US/profile/Trends/jobs?map=burden` | See the median share of household income cash renters spend on gross rent. Select a state to open Housing. |
| `#2026-12-r2/US/profile/Trends/jobs?map=rent` | See 2025 median monthly gross rent, including tenant-paid utilities, and Census margins of error. |
| `#2026-12-r2/US/profile/Trends/jobs?indicator=gdp` | US real GDP growth since Q3 2020 and current-dollar GDP size. Use `indicator=cpi` or `indicator=earnings` for prices or pay. |
| `#2026-12-r2/IN/profile/Trends/jobs` | Indiana labor, GDP, leading industries, household figures and Kokomo story |
| `#2026-12-r2/IN/profile/Trends/jobs?output` | Open Indiana’s GDP, seven-year growth history and expandable breakdown of 20 industry sectors. Also available by searching “Indiana GDP”. |
| `#2026-12-r2/IN/profile/Trends/jobs?output&sectors` | Open Indiana’s expanded GDP industry breakdown. |
| `#2026-12-r2/IN/profile/Trends/jobs?output&sector=31-33` | Go to manufacturing in Indiana’s GDP breakdown. |
| `#2026-12-r2/US/profile/Trends/jobs/OH` | Open the Intel Ohio One timeline from the national overview. Search “Intel Ohio One”, “Vogtle” or “TSMC Arizona” for the new initiatives. |
| `#2026-12-r2/WA/profile/Trends/jobs/east-link` | Open the East Link timeline on Washington’s profile. The Lynnwood Link timeline uses the existing `/WA` story segment. |
| `#2026-12-r2/WA/IN/Overview/rent` | 2025 ACS rent and the separate caution about overlapping income shares |
| `#2026-12-r2/IN/US/Overview/income` | Indiana's private manufacturing jobs, the US share and poverty estimates |
| `#2026-12-r2/WA/IN/Trends/unemployment` | November 2025 to November 2026 changes in percentage points |
| `#2026-12-r2/MI/WI/Overview/rent?low&sources` | Inconclusive rent comparison, rankings and source notes |

Run `python3 -B scripts/edition.py` to verify the [dated inputs](data/2026-12-r2/README.md). Both editions use the same local search behavior, with separate suggestion history. Shared measurement is off. See the [delivery register](docs/plans/004-delivery.md) for verification and review status.

Reproduce the [December 29 national indicators](data/national/README.md) offline with `python3 -B scripts/national.py` and the [state GDP figures](data/state-gdp/README.md) with `python3 -B scripts/state_gdp.py`. Run `python3 -B -m unittest discover -s tests` to check the published values and source pins. GDP appears on the national overview and state profiles. Regional price levels remain a separate measure.
