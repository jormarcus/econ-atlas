# Plan 005 · How is the US economy doing?

- **Status:** Active. Jordan approved implementation on 2026-12-28.
- **Created:** 2026-12-28 · **Updated:** 2026-12-28
- **Supersedes:** [004](../archive/004_state-comparison.plan.md) as the product direction. Preserve its dated comparisons and publication safeguards.
- **Decision:** [Product record](../../product/decisions.md#2026-12-28--open-on-the-united-states)

## Changelog

- 2026-12-28 · v2 · Jordan approved the plan. Start with the national labor update and state profiles.

- 2026-12-28 · v1 · Lead with the US, open a state directly and keep comparison optional.

## First release

Open the root on a short national update above the frosted map. The first edition answers a specific question about work. Give the section that title so readers know what the evidence covers.

> **Work in the United States**
>
> In November 2026, US employers had 760,000 more payroll jobs than a year earlier. Unemployment fell from 4.5% to 4.0% over the same period.

Generate the sentence from the [dated BLS inputs](../../../data/labor/README.md). Mark November payrolls preliminary beside the figure. Explain that employers count jobs and the household survey counts people. Show the national estimates directly. Never sum state figures or give the whole economy a score.

**Where did jobs grow?** Shade states by the percentage change in nonfarm payrolls over those same twelve months. Give the map a dated legend centered on zero, a distinct missing-data treatment and a searchable text list with values. Make clear that the headline counts jobs and the map shows growth rates. Each state and DC opens its own profile in one action, even without a value.

**What is happening in my state?** Lead with the selected state's job change and unemployment. Keep the US rate nearby for context. Then show leading industries by share of private jobs, household income, rent and rent burden with their own dates. Preserve uncertainty, suppression and source details. Keep education and spending accessible. Offer Compare as a secondary action that retains the state and measure while the reader chooses a peer.

**What is being built?** Feature the two documented milestones, Lynnwood Link and the Kokomo battery plant, below the national map and on the relevant profiles. Label these as selected stories. Open a dated timeline with evidence beside each claim. Distinguish announcements, spending, completion and service. Leave out unsupported claims and avoid implying a project caused statewide job growth. Return to the originating view.

## Navigation and recovery

- A place search opens its profile. A measure alone uses the current place, starting with the US. Explicit two-place requests open Compare. Keep search local and shared collection off.
- Give national and state views distinct dated links. Preserve the selected measure, place, edition and detail on reload and Back. Offer a US overview link from every profile. Keep existing comparison links, including undated pairs, rankings, sources and Reset behavior.
- Explain unavailable editions and offer the current version explicitly. On refresh failure retain the last verified edition with its date. For a missing figure name the gap and offer a supported measure.

## Next priorities

1. **Complete the national picture.** Add real GDP growth first, then consumer inflation and hourly pay. Show BEA real GDP change from the same quarter a year earlier, with current-dollar GDP size in detail. Use BLS national CPI-U and private nonfarm average hourly earnings over twelve months. Label pay before inflation. Keep each period visible. Require dated inputs, series definitions, revision checks and reproducible calculations before adding each figure. Existing regional price levels cannot measure inflation.
2. **Deepen state profiles.** Verify BEA state output and industry shares separately from employment. Keep national-only indicators on the US page where comparable state figures are unavailable.
3. **Expand initiatives.** Prioritize projects with verifiable changes in cost, schedule or delivery. Review open projects monthly and at milestones. Keep [California rail](../../research/california-rail.md) on hold pending primary evidence.

## Acceptance before release

- Reproduce the [r2 snapshot](../../../data/2026-12-r2/README.md) for all 52 places. Check the national job difference as (159,209 − 158,449) × 1,000 and the unemployment decline as 0.5 percentage points. Verify map rates against the list and profiles, including decline, zero and missing cases.
- Open every state and DC without a second selector. Check both stories, search, Compare, Back and reload. Restore Washington–Indiana rent at $720 for 2026-12 and $686 for 2026-12-r2 with original sources.
- Check keyboard access, touch targets including DC and Rhode Island, narrow layouts and doubled text. Capture desktop and phone screens. Run lint and typecheck locally, tests and build in the cloud, then independent read-only QA on a pinned revision.
- Review comprehension and state discovery per the decision record. Reader sessions and physical devices remain optional. Deployment and shared analytics require separate decisions.
