# Observed comparison study

Use the same reviewed build and the dated candidate link for all five sessions. Record the build SHA and edition once. Include a small phone and desktop. Recruit people who did not build the feature. Do not collect names, recordings, typed searches or personal place choices. Stop if a participant wishes to leave.

## Ask first, without hints

Open `#2026-12-r2/WA/IN/Overview/rent`. Ask “What would you tell a friend about renting in these two states?” Then ask “Can you change one of the states to another place you’re curious about?” Give no guidance about controls. Count a pass only when the same reader explains both measures and changes a state unaided. Record a separate tally for each task as well as the combined count.

## Rotate follow-ups after scoring

| Task | Starting point | What to observe |
| --- | --- | --- |
| Closely matched rents | `#2026-12-r2/MI/WI/Overview/rent` | Ask which place the reader can confidently call more expensive. Do they notice uncertainty? |
| Small targets | `#2026-12-r2/DC/RI/Overview/rent` | Try Massachusetts, Connecticut and Rhode Island. Check taps and the selectors, including enlarged text. |
| Coverage gap | `#2026-12-r2/DC/US/Overview/income` | Ask what the industry comparison can say about mining. An absent sector is unknown, never zero. |
| Profile | `#2026-12-r2/IN/US/Overview/income` | Ask what the industry count and share describe and how the US compares. |
| Trends | `#2026-12-r2/WA/IN/Trends/jobs` | Ask what changed, over which period, and how a change in unemployment differs from payroll growth. |
| Project | `#2026-12-r2/WA/IN/Overview/rent/WA` | Ask what happened and when. A past target is distinct from observed service. |

Also ask whether the price index measures inflation and whether spending per person equals the reader’s own bills. Observe one repeated search with local suggestions, then clear suggestions. Never record the search text. Check the named missing-value fallback in a separate controlled QA fixture if every displayed row is complete.

## Facilitator key

The [candidate ACS extracts](../../data/2026-12-r2/acs) report monthly gross rent of $1,873 and $1,187. The $686 difference compares estimated medians. The independently estimated shares of income are 30.3% and 29.3%, each with a 90% margin of 0.6 percentage points. Their intervals overlap. Michigan and Wisconsin differ by only $1 in estimated rent. Do not show these answers before the tasks.

## Aggregate record

No observations recorded yet. Record counts as completed over attempted, the combined pass count, device and browser coverage, recurring misunderstandings, and the next decision in [the decision record](decisions.md). Keep the full five-reader denominator for acceptance. At least four must pass both opening tasks. Repeated confusion blocks release even if another task passes. Revisit by 2027-01-25.
