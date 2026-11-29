# Design

The chosen direction is **Ask Home** for the home page and **Command Map** for the map page: a dark, calm, modern strategy-game look with a real map. Build from these two mocks. The rest are earlier explorations, kept for reference.

Open any `.html` file in a browser. They are self-contained (the fonts load from Google Fonts), and buttons with a Play behavior work, such as "Pull a thread" on Command Map. Screenshots are in `screenshots/`. All numbers in the mocks are sample data.

The live design canvas: https://claude.ai/artifact/MgwKHGZvUJeQJo2DFwSqNP

## Chosen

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
