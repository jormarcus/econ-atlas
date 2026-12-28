# Plan 004 · Synthetic search checks

The [test-only reference model](../../tests/learning.test.ts) exercises the five counters in [Plan 004, updated 2026-12-28](../plans/active/004_state-comparison.plan.md#use-searches-to-improve-the-next-edition). The [owner decision](../product/decisions.md#parallel-delivery-review--2026-12-28) holds the Washington–Indiana opening and keeps collection off. Search suggestions use the last 30 measure selections within 30 days locally. Clearing history restores the defaults. [Local search](../../src/app/Search.tsx)

Run `node --test tests/learning.test.ts` with Node 24, or `node --import tsx --test tests/learning.test.ts` with the project's tools installed. The fixtures supply outcomes, advance a simulated clock and compare exact increments in memory. The counts are synthetic boundary cases. **Testing the specification cannot certify unbuilt production analytics.**

## What the model checks

| Counter | Expected behavior |
| --- | --- |
| `search_submitted` | A nonblank commitment counts once by broad topic or unknown and outcome. Empty input and suggestions before typing count zero. Matched, ambiguous, unsupported and unknown stay distinct. |
| `result_opened` | Only the first successful opening for a matched submission counts. The breakdown is topic and profile, comparison, metric or initiative. |
| `search_retried` | A replacement before an opening credits the previous topic once. A failed opening leaves the search eligible. |
| `gap_selected` | A voluntary choice after an unknown result counts by the selected broad topic alone. The current buttons cover childcare, insurance and wages. A recognized unsupported request already names the gap. |
| `answer_feedback` | The first voluntary yes or no for the opened result counts by topic. Repeated or changed answers add nothing. |

The model starts off. Consent applies prospectively. Switching off or leaving clears attribution. The fixture treats 60 seconds as inclusive and expires attribution after that boundary, including feedback eligibility. Resolving an ambiguity starts a fresh matched submission without a retry. The model accepts one gap choice per no-match prompt. These conventions and the sample topic list are test assumptions for review.

Only fixed labels enter the increment tuples. The privacy test supplies arbitrary text and invalid labels and checks the exact output and retained page state. The fixture assumes the caller supplies the correct local classification and knows which result belongs to the current search.

The report fixture covers one complete partition. It hides cells below 10, including zero, and withholds the total whenever any cell is hidden. This prevents subtraction within that partition. Weekly totals expire when the week index advances by 12, including after skipped reviews. The fixture uses integer week indices and a single in-memory map.

## Approval and evidence still needed

1. Follow the [delivery register](../plans/004-delivery.md#reader-protocol) first. Observe five readers on the dated opening. Require four to explain both rent measures and replace a state unaided. Repeated confusion blocks the wording. Record aggregate outcomes and coverage without queries or identifiers.
2. Obtain Jordan's explicit approval before shared measurement. Review the topic list, timing and reporting rules. Require a short explanation, explicit opt-in, a working off switch and identical browsing and search with collection off. Keep separate project and metric interest in observed studies pending approval. [Delivery queue](../plans/README.md#delivery-queue--2026-12-28)
3. Before enabling anything, repeat the checks against the actual implementation. Verify consent changes, stale results, navigation, retries and duplicate actions. Inspect requests, URLs, logs, error reports and third-party calls for free text. Exclude hashes, keystrokes, exact times, place pairs, visitor or session identifiers, stored IP addresses, tracking cookies, referrers and event joins. Keep attribution in page memory. Disable collection if any exclusion fails.
4. Verify deletion from actual storage and test all published tables together for disclosure through subtotals, overlapping periods and successive releases. The single-partition check covers only within-table subtraction.
5. After approval and verification, review four comparable completed weeks at a time. Require at least 30 submissions per topic and sufficient reportable cells before applying the plan's triggers. Record the hypothesis, denominator, change and reversal condition. Use observed tasks when evidence is sparse. Opt-in searches measure submissions and cannot establish visitor demand or justify automatic publication.
