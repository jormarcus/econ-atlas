# Design

**Working direction · 2026-12-28.** [Plan 005](../plans/active/005_us-overview.plan.md) calls for a US overview with the frosted map. The existing comparison screens remain references for the optional tool. See the [desktop](screenshots/compare/Compare.png), [phone](screenshots/compare/CompareMobile.png) and [product decisions](../product/decisions.md). The [search example](screenshots/compare/search.png) is a separate experiment.

## Earlier explorations

**Not finalized (Dec 27, 2026).** Jordan has not picked a look. He rejected the realistic Earth mock and wants the USA only for now. [Plan 002](../plans/archive/002_3d-atlas.plan.md) lists what was tried and what he said.

**Last direction he liked the options in (Dec 2026): the Atlas mock, one 3D scene that combines the Globe, Raised Map and Time Machine mocks.** It uses real data from `/data`. The interactive mocks are on a [design canvas](https://claude.ai/artifact/AKtx9GawsdQdPxoBR4Y3xy) (private to Jordan). The design rules at the end of this page still apply.

| Atlas, map view | Atlas, globe view |
| --- | --- |
| ![Atlas map](screenshots/3d/atlas.png) | ![Atlas globe](screenshots/3d/atlas-globe.png) |

The two mocks it grew from:

| Raised Map | Globe |
| --- | --- |
| ![Raised Map](screenshots/3d/raised-map.png) | ![Globe](screenshots/3d/globe.png) |

## First direction (Nov 2026, replaced)

The first direction was **Ask Home** for the home page and **Command Map** for the map page: a dark, calm, modern strategy-game look with a real map. The fonts, colors and card style carry over to the 3D design.

Open any `.html` file in a browser. They are self-contained (the fonts load from Google Fonts), and buttons with a Play behavior work, such as "Pull a thread" on Command Map. Screenshots are in `screenshots/`. All numbers in these 2D mocks are sample data.

The live design canvas: https://claude.ai/artifact/MgwKHGZvUJeQJo2DFwSqNP

## Chosen in November

| Mock | Page | Notes |
| --- | --- | --- |
| `mocks/AskHome.html` | Home | Ask bar, top answer, today's moves, rankings. This sets the fonts and card style. |
| `mocks/CommandMap.html` | Map | Layer rail, map with flows and hotspots, place panel, "Pull a thread". |

## Explored, not chosen

| Mock | Idea |
| --- | --- |
| `Main.html` | Night Atlas: dark map with glowing trade arcs |
| `Waterworks.html` | Industries as water tanks and pipes |
| `MetroLines.html` | Supply chains as subway lines |
| `Almanac.html` | Printed-atlas page per state |
| `ToyTown.html` | A state as a toy city |
| `MissionControl.html` | Dense terminal dashboard |
| `GuideFirst.html` | Chat-first layout |
| `ScrollStory.html` | Guided scroll tour (a possible tour format later) |
| `HexBoard.html` | Board-game hex map |
| `PocketCards.html` | Phone feed with a daily puzzle (a possible phone layout later) |
| `AskMap.html` | Home and Map merged on one screen (rejected in favor of two pages) |

## Design rules

- Lead with one plain sentence, then the visual.
- Compare to something familiar and show change, not only size.
- About five items per list, the rest behind "more".
- Everyday words, with technical labels behind a tap.
- Icons: custom line glyphs in colored badges, one color per industry family, not photos.
