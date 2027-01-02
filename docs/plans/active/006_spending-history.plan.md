# Plan 006 · Where does government spending go?

- **Status:** Active. Jordan approved implementation on 2027-01-01.
- **Created:** 2027-01-01 · **Updated:** 2027-01-01
- **Supersedes:** None. Extends [Plan 005](005_us-overview.plan.md).
- **Decision:** [Product record](../../product/decisions.md#2027-01-01--spending-history-proposal)

## Changelog

- 2027-01-01 · v3 · Jordan approved horizontal desktop history and vertical mobile history.

- 2027-01-01 · v2 · Jordan approved federal and state spending history.

- 2027-01-01 · v1 · Propose an interactive federal spending history followed by state profiles.

## Start with one dollar

Link **Where does federal spending go?** from the US overview and local searches such as “where do my taxes go?” Keep the opening summary and map unchanged.

Open on the latest verified actual fiscal year. Show what each category received out of every dollar spent, with the fiscal year, total outlays and source beside it. Explain up front, “Taxes, borrowing and other income fund federal spending. These amounts show how the government spent a dollar overall. We can’t trace your individual payment.”

Show the full history at rest. On desktop years run left to right above the breakdown, with milestones above the chart. On phones years run down the left. Each annual slice spans 0–100% of that year’s spending. Keep categories in a fixed order so readers can follow one band across decades. Selecting a year moves a year guide and updates a list of category names, cents and dollar amounts. Selecting a category highlights its band and keeps it selected as the year changes.

Play reveals the chart from the earliest comparable year onward, updating the breakdown as it goes. Pause holds the current year. Dragging the year control or using arrow keys pauses and selects a year. Replay starts over. Keep the scale fixed and show only milestones supported by dated evidence, such as a verified crossover between two categories. On phones, put the breakdown below the chart and move notes into the selected year’s detail.

## Federal data first

Use [OMB Historical Tables](https://www.whitehouse.gov/omb/information-resources/budget/historical-tables/), starting with Table 3.1 (1940 onward). Check actuals against Table 1.1. Exclude estimates and the 1976 transition quarter from the annual sequence and explain the calendar change. Confirm the earliest comparable year before promising a range.

Map each function once. Start with national defense, Social Security, Medicare, health, income security, veterans benefits and services, net interest and other functions. Show what “Other” includes. Keep the broad health label. Table 3.2 can support a separate Medicaid detail only where subfunctions are available and verified.

Reconcile signed amounts to published net outlays. Show undistributed offsetting receipts in the reconciliation and include them in the net remainder. Explain these deductions beside the total. If a displayed group is negative, show the signed table for that year and break the bands. Never clip, silently rescale or interpolate across gaps. Calculate shares before rounding and explain any displayed rounding difference.

## Then open a state

From a state profile, use [Census State Government Finances](https://www.census.gov/programs-surveys/state/data/tables.html), starting with [GS00SG01](https://www.census.gov/data/tables/2024/econ/state/historical-tables.html). Verify one common fiscal year for all 50 states first. Add playback only for comparable consecutive releases. Explain DC’s combined state and local responsibilities separately and keep it outside the state series.

Use state government general expenditure, including aid to local governments. Test education, public welfare, highways, health, hospitals, corrections and a documented remainder against the published total. Avoid overlapping parent and child rows. Explain that federal grants help fund state spending and local governments’ own expenditures are outside this view. Never add federal and state totals together. Show each source’s own year and definitions.

## Release checks

- Save dated inputs under `data/`, with retrieval and publication dates, units, source rows, category mapping, revision history and reproducible calculations. Reject duplicate rows, missing required amounts and unexplained discrepancies beyond source rounding. Distinguish zero from unavailable. Retain the last verified edition on failure.
- Verify early, middle and latest years against source rows. Check chart, cents and accessible table agree. Restore place, edition, category and year on reload and Back, paused. Explain unavailable links.
- Test keyboard, touch, narrow screens, doubled text and reduced motion. Provide a complete table and direct year selection without animation or reliance on color. Verify existing search, map and comparison links.
- At first reader review, ask five people to find one category’s share in two years and explain what the dollar represents. Revise labels or playback if fewer than four succeed at both. Review coverage again at each source release.
