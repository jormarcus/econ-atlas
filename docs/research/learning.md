# Learning through a second look

Research note for discussion · December 2026 · [Visual examples](visual-stories.md)

The most useful thing someone might take away is a new question to ask the next time they see a ranking. For manufacturing, that question is **“Big compared with what?”** Give the first answer immediately. Let one easy change reveal why a different answer can also be true.

## What to borrow

| Reference | What the visitor does | Adaptation for Econ Atlas |
| --- | --- | --- |
| [Seeing Theory, Basic Probability](https://seeing-theory.brown.edu/basic-probability/) | Change a coin's weighting, flip it, compare the observations with the expected distribution. | Keep the thing being explained visible while the reader changes one condition. The data in the first story are historical, so only the comparison changes. |
| [Brilliant, Data Analysis](https://brilliant.org/data/) | Work through short problems with immediate feedback. | Let the chart supply feedback. Skip course sequencing, streaks and correctness messages. |
| [Khan Academy, Khanmigo](https://www.khanmigo.ai/learners) | Get tutoring in the context of the specific exercise, article or video. | “What does share mean here?” should point at the actual numerator and denominator. A generic definition misses the teaching opportunity. |
| [NYT, You Draw It](https://awards.journalists.org/entries/the-upshot-inequality/) | Make a prediction, then see how it compares with the data. | Try an optional guess on a second state pair. A required quiz before the visitor gets any value could put people off. |

These products illustrate interaction patterns. Evidence for learning needs its own test. In [Bastani et al.'s high school math experiment](https://pubmed.ncbi.nlm.nih.gov/40560616/), access to a general GPT interface improved practice performance but hurt subsequent unaided performance relative to the control. A scaffolded tutor mitigated that problem. This was classroom math. It motivates checking what visitors can do independently here, without claiming a similar effect in an atlas.

## A teachable comparison

Use the [BLS 2022 private employment table](https://www.bls.gov/opub/ted/2023/a-look-at-manufacturing-jobs-on-national-manufacturing-day.htm) as a dated historical example. The product and data reviews raised two problems. A big state having more jobs is unsurprising, and switching charts can make people forget the first result.

1. **Start with the tension.** “California had more manufacturing jobs. In Indiana, manufacturing accounted for a bigger slice of private jobs.” Show the counts, the year and the source. Both states stay in the same order.
2. **Offer “Show the share.”** Redraw two aligned bars with a clearly labeled percentage scale. Keep the first conclusion in view. On “How is that worked out?” expand Indiana’s manufacturing count over its total private jobs, with the same visual emphasis as the bars. Show a text equivalent. A share describes jobs that existed. It says nothing directly about the odds of getting hired.
3. **Offer “Try my state.”** Hold the year, industry and unit fixed. Keep one comparator visible and let the reader replace the other. A near tie or a pair with the same leader on both measures deserves its own accurate sentence.
4. **Only then go inside manufacturing.** Label the new population “Of Indiana’s private manufacturing jobs.” Show where the smaller group came from. A transport-equipment share here has a different denominator from the original statewide share.

Avoid a subtle data trap. In the BLS table Michigan ranks above Alabama on location quotient but below it on private manufacturing share. [BLS describes the standard location quotient calculation](https://www.bls.gov/cew/about-data/location-quotients-explained.htm) using employment across all ownerships as the denominator. Sort on the measure the reader actually sees. Never silently substitute the prototype's industry share of GDP.

The analogous project lesson is **“What counts as built?”** Show the announcement alongside the latest dated evidence for the same scope. Let the reader distinguish funding, work completed and service opened. Gaps stay unknown. The data review ruled out one progress bar because payments and physical work can advance independently.

## What would justify AI?

First, see which requests people express spontaneously after using the normal controls. If a direct button answers a common question, keep it. For harder requests, have a researcher interpret the reader's words and operate the mock with their knowledge. Compare that experience with direct manipulation before paying for an inference service.

| Reader asks | Proposed response | What to reject |
| --- | --- | --- |
| “What about Wisconsin instead?” | Replace the selected comparison slot, retain the year and measure, show the interpreted comparison with Undo. Ask which slot if unclear. | A new conversation that silently resets to today's figures. |
| “Is it bigger there?” | Offer “More jobs” and “Larger share of private jobs.” | Guessing which measure the reader meant. |
| “Did this plant cause that increase?” | Show the dates, then say that coincident timing cannot isolate an effect. Offer a checked trend if available. | A causal story based on the project description or timing alone. |
| “What if demand falls?” | Later, open a separately labeled scenario with a named model, input, baseline, assumptions and reset. Explain the difference between output and employment. | Turning a national supplier relationship into a local layoff prediction. |

**Prototype audit.** In the reviewed `origin/feat/prototype` branch, `src/app/api/guide/route.ts` sends a question and optional place. It lacks the displayed period, comparison, unit and project scope. `src/lib/answer.ts` checks placeholders and digits, but a sentence with valid placeholders can still reverse the comparison or claim causation. Preserve the checked query approach. Have the app choose the factual sentence from computed results, including direction, tie, unavailable and revision cases. Bind follow-ups to available actions. Replace free-form fallback explanations with reviewed concept notes or an explicit gap.

**Separate four kinds of answers.** Observations need a dated source. Associations need matched periods and populations. Possible explanations need cited evidence and visible uncertainty. Scenarios need a reproducible model and its limits. A model can suggest a relevant explanation or draft copy for review. It should never promote one kind of claim to another. An unavailable guide must leave the chart, methods and direct controls usable.

**Test for transfer.** Close the explanation. Show Wisconsin and Texas from the same table. Ask “Which has more manufacturing jobs? Which has a bigger share? How can both answers make sense?” Then ask what the comparison says about job openings. Listen for the denominator and an ability to say what is unknown. If people repeat a state's name but cannot explain the relationship, revise the chart before adding a tutor. If they can explain it but struggle to request a new comparison, that is the opening for language-based navigation.
