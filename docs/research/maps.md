# When should the map move?

Discovery notes · 2026-12-27 · [Proposal](../plans/archive/003_discovery.plan.md)

A state is a good handle for a person to grab. Its land area is a poor proxy for how many people work there. Give geography the job of locating and connecting things. Give a common baseline the job of comparing them.

## Read the old pictures together

| [Ask Home](../design/mocks/AskHome.html) | [Command Map](../design/mocks/CommandMap.html) | [Atlas](../design/screenshots/3d/atlas.png) |
|---|---|---|
| ![A question field over several competing rankings](../design/mocks/screenshots/AskHome.png) | ![Ohio linked to other states by flow lines over a growth map](../design/mocks/screenshots/CommandMap.png) | ![Raised states, ranking, labels and playback](../design/screenshots/3d/atlas.png) |

Read these as compositions only. The first two contain illustrative data. Home gives a good answer but asks a blank question above it. Command Map asks us to decode flows and growth simultaneously. Atlas improves continuity, yet Idaho's callout, a stack of neighboring labels, Texas's huge face, the ranking and unrelated moves all compete. On the [globe](../design/screenshots/3d/atlas-globe.png) the actionable area shrinks again. A paler material alone leaves that problem intact.

Rescue the [Almanac's](../design/mocks/screenshots/Almanac.png) strong place name, [Scroll Story's](../design/mocks/screenshots/ScrollStory.png) single changing illustration and [Ask Map's](../design/mocks/screenshots/AskMap.png) persistence. Plan 002 records the later Earth, USA and layout reactions. Those private artboards aren't in the checkout. A rejected layout doesn't establish that people dislike the underlying subject.

## Reference board

| Look closely at | Borrow | Where the analogy breaks |
|---|---|---|
| [Population Mountains](https://pudding.cool/2018/12/3d-cities-story/) → [Human Terrain](https://pudding.cool/2018/10/city_3d/) | Explain one flat cell, give it height, then let the reader roam. A striking spatial pattern earns the transition. | Cells have equal area. Raising Texas and Rhode Island equally creates radically different visual volumes. Never invite a volume comparison of jobs. |
| [Tilt Map paper, figures and study](https://arxiv.org/pdf/2006.14120) | Coordinate a map with bars and keep the selected places identifiable across views. | The speed/accuracy finding cited in 002 is from VR population-density tasks. It cannot settle phone usability or justify uncapped prisms. |
| [Opportunity Atlas, guide p. 1](https://opportunityinsights.org/wp-content/uploads/2024/07/Opportunity_Atlas_User_Guide_Modules_1_and_2.pdf#page=1) | A person can start from a place even when they don't know the variable's name. | The full controls surrounding the map are useful later. Keep only place search in the opening frame. |
| [Mont Saint Michel 3D, creator's stills](https://discourse.threejs.org/t/mont-saint-michel-3d/25314) · [first frame](https://canada1.discourse-cdn.com/flex035/uploads/threejs/original/3X/a/7/a7d680aede489955694ca67db01713753c01b343.jpeg) | One carefully lit miniature occupies the center. Years sit on a quiet edge. Use a change of era to reveal what physically appeared. | Save bespoke assets for a specific structure. Bare icon controls and low-contrast type lose beginners. |
| [Apple Maps annotations](https://developer.apple.com/design/human-interface-guidelines/maps) · [Mapbox chapter demo](https://docs.mapbox.com/mapbox-gl-js/example/scroll-fly-to/) | Let a named landmark open its evidence. Moving from Washington to a rail corridor is a meaningful scale change. | Don't fly on every scroll or when only the metric changed. Show a schematic labeled as such if the alignment isn't verified. |
| [Awwwards Three.js gallery](https://www.awwwards.com/websites/three-js/) · [Google globe gallery](https://experiments.withgoogle.com/chrome/globe) · [GitHub globe breakdown](https://github.blog/engineering/how-we-built-the-github-globe/) | Study composition before interaction and GitHub's adaptation to the device. Arcs make sense for genuine origin–destination data. | A portfolio can ask visitors to learn navigation. Here a globe implies worldwide coverage, arcs imply a measured connection, and an intro costs the first question. |

These are visual and technical precedents, not performance tests. No inference about device speed from a still.

## A material study worth doing after discussion

Use exactly the same labels, content and framing twice. First make a flat, beautifully typeset US plate. Then give the same silhouette a shallow oblique view like a precisely machined relief. Try a cool satin top, frosted sides, a thin bevel catching light, soft contact shadow and warm white surroundings. Keep the camera nearly orthographic. Let the seams show fitting without opening artificial gaps. Test New England, Michigan's peninsulas and islands before polishing Texas. Try curvature only at the far edge of the background. Neighboring countries can recede into that surface. No data or affordances there.

- **Selection:** use an ink outline and a name. If a piece lifts, both selected states lift equally. If anyone reads it as a value, remove the lift. Test a tiny cutaway of a station or bridge as a more informative place to spend the 3D effort.
- **Value:** in a totals comparison, locate the pair and put counts on aligned bars. In a growth-rate view color states relative to an explicit zero with a perceptually ordered, color-vision-tested scale. Mark the national result on the chart separately. A percentage above zero can still trail the US. Give missing observations an explicit pattern and text. Keep lighting off quantitative faces. Fix the domain across dates for the same measure and visibly replace the legend when units change.
- **Type:** plain sentence in mixed case, compact tabular numerals aligned by row, direct labels. One accent on the action. Paper and ink should survive grayscale. Try the same scene without surfaces or shadows before adding any floating card.
- **Geography:** labeled Alaska and Hawaii insets, DC callout and a searchable list for every geography. Clearly indicate shifted locations and different scales. No location permission. Maintain a focusable alternative for every map action, visible focus, text summary and data table. Announce the new comparison once. Keep focus on the switch. No hover dependency, scroll capture or motion required.
- **Phone:** answer, compact locator, two labeled rows and action in reading order. Let the next section scroll normally. At large text sizes the locator can move below the answer and controls. Try a small phone at 200% text, keyboard and screen reader, reduced motion and WebGL unavailable. Preserve the exact URL and evidence in each mode.

Later, if depth earns its place, compare a pre-rendered relief with vector hit areas against a real-time scene. Follow Three.js guidance on [drawing only on changes](https://threejs.org/manual/pages/rendering-on-demand.html) and [pixel budgets](https://threejs.org/manual/pages/responsive.html). Measure first usable answer, input lag, frame time while moving and idle redraws on a real midrange phone. Show readable HTML first. Reduce pixel count and drop dynamic shadows before falling back to flat. Test loss of graphics context. A cinematic arrival is optional replay only if visitors actually want it.
