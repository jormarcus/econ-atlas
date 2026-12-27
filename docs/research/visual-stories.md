# What the chart should do

Visual research · December 2026 · [Learning and the guide](learning.md)

**Use the map for “where else?” Give “how much?” its own aligned marks.** Test a beautiful map against a simple question. After looking at Indiana, can a visitor spot a regional pattern, pick a neighbor and check whether the pattern holds? If the map just repeats which of two states won, its size is hard to defend.

## Six references to open while sketching

### 1. StatMuse gets the sentence right

Compare the [NBA front page](https://www.statmuse.com/nba) with a [specific career scoring answer](https://www.statmuse.com/nba/ask/most-career-points-all-time-nba). The result gives the player illustration and a sentence with the player name linked at heading scale. A remarkably dense table follows. Related searches sit below that table, and several change the subject entirely.

Borrow the hierarchy. A reader should be able to touch **Indiana** in the answer to change focus. Move a single related question up next to its evidence. For example, “What do those factories make?” would keep the current state. Leave the wide table for an explicit inspection action. A blank search field makes the newcomer do the editor's job.

### 2. FiveThirtyEight gives the eye a destination

Look at the [preserved 2020 snake chart](https://coolinfographics.com/blog/2020/9/12/meet-the-new-snake-chart). The original forecast URL now redirects. The path orders states by one variable, uses segment length for another, and gives readers a threshold to find. Its most useful annotation is an instruction for how to read the picture.

Try a much simpler task. Put a labeled US tick across the two state share bars. “Look for states past the US mark” makes the next action obvious. Use the national share calculated from national totals. Avoid a red versus blue scale or a win/loss metaphor. A greater concentration can represent both expertise and exposure.

### 3. The Pudding earns the move into depth

[Population Mountains](https://pudding.cool/2018/12/3d-cities-story/) starts in one city, explains the dots and tint, raises those same units, then puts regions at comparable scales. A memorable skyline comes after a reader has learned the unit.

The units there are equal-area cells. US states differ enormously in area. A raised Texas and a raised Rhode Island could appear to represent different amounts even at identical heights. Test a thin physical edge for every state and a small lift **only for selection**. Let a flat tint carry share. Keep the comparison bars stationary. Try data-driven relief separately and check whether visitors can tell what height encodes.

### 4. Our World in Data makes a chart inspectable

Open [manufacturing's share of GDP](https://ourworldindata.org/grapher/manufacturing-value-added-to-gdp). The title includes the denominator. Data details separate the unit, coverage, update date, expected refresh and upstream sources. Its latest view even explains how nearby years are substituted.

Keep “private jobs” and the observation year visible on the face of the chart. Expand to reveal the calculation, released vintage and exact source table. A synchronized comparison should use one common year or show an explicit gap. GDP share and employment share need different titles, even when the industry name stays the same.

### 5. The New York Times makes the reader's belief visible

[You Draw It](https://www.nytimes.com/interactive/2015/05/28/upshot/you-draw-it-how-family-income-affects-childrens-college-chances.html) invites a guess about family income and college attendance, then gives the guess a visual counterpart. See the [newsroom's award entry](https://awards.journalists.org/entries/the-upshot-inequality/) and [captured example on page 18](https://sites.cc.gatech.edu/people/home/stasko/4460/Notes/storytelling.pdf#page=18). The original was inaccessible during review.

Keep the first answer immediate. On a second pair of places, try “Which has the bigger share?” with two labeled choices and a skip link. Mark the guessed state with an outline and show both actual values. A reader using keys or a phone should be able to do this without drawing a line. Drop the guess if it feels like homework.

### 6. Financial Times starts with the relationship

The [FT Visual Vocabulary poster and templates](https://github.com/Financial-Times/chart-doctor/tree/main/visual-vocabulary) group forms by the task they support. Use it as a check on the urge to turn every new source into a layer.

| Reader's question | First marks to try | Likely misreading to prevent |
| --- | --- | --- |
| Where does manufacturing stand out? | Share map with selected-state and national values beside it | Large land area mistaken for large workforce |
| How many jobs? | Two horizontal bars from zero, direct values, same state order | Unequal scales exaggerating the difference |
| Has the gap narrowed? | Two lines with labels at their ends, common date range | Changing the year or denominator silently |
| What changed after the announcement? | Original and revised dates on one track, separately dated evidence of work below | Spending treated as percent complete |
| Which places look similar? | Small multiples of sector shares, same sector order and scale | Similar industrial mix mistaken for similar living standards |

## What to mock after discussion

Reuse the sentence from [Ask Home](../design/mocks/screenshots/AskHome.png), the place context from [Command Map](../design/mocks/screenshots/CommandMap.png) and the geographic focus of [Atlas](../design/screenshots/3d/atlas.png). Keep the original mock figures out. Draw a single answer in three successive states, using the [BLS historical comparison](https://www.bls.gov/opub/ted/2023/a-look-at-manufacturing-jobs-on-national-manufacturing-day.htm).

1. A dated takeaway and two states with directly labeled job counts. The map outlines the pair. No continuous color scale is needed for totals.
2. The same states with private employment shares. Add a national tick and a labeled map scale. Retain the count conclusion so the switch is intelligible in a still image.
3. Replace one state. Check a near tie and a missing value, then show where to inspect the calculation. Keep the reader's previous pair one step away.

Use one typographic hierarchy across all three. The takeaway is the largest text. Numerals line up in a consistent column with tabular figures. A plain sentence beside the mark explains the change. Dates and sources stay legible without hover. Reserve accent color for the active state and repeat the selection with a name and outline. On a phone, keep the takeaway, comparison and next action together, with the map able to yield space. Test keyboard selection, a text table and a no-motion state alongside the main view.

**What could change this recommendation?** Show the very same task with the map prominent and with the chart prominent. Observe the first accurate explanation and whether people voluntarily investigate another place. If people understand both but only explore with the map, keep the large map. If the map attracts taps but readers cannot tell counts from shares, repair the unit change before refining lighting.
