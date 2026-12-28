# December r2 layout review

[Plan 004](../plans/004-delivery.md) · [Browser findings](r2-browser.md) · Base `0210ed6bdb1358d91994c22611cdf464dfe3d2f7`

## Owner decision

Keep the approved opening, local search and dated comparisons. The browser review found a clipped heading, shortened names, overflowing cards and missing arrows. Allow more room for enlarged text and use drawn arrows. Keep native keyboard controls and preserve map badge protection. Revisit if a normal layout shifts, a selected name clips or a previously reachable anchor fails.

Check the opening, profiles and Trends at 320, 390 and 1440 pixels with normal and doubled text. Verify Michigan with WA/IN and IN/OH, the small-state fixes, industry history and the dated download. Use the existing release review for any editorial changes.

## Chromium results

Playwright with Linux Chromium 156.0.8078.79 against the Next 15.5.29 production build. Used touch at 320 × 640 and 390 × 844, mouse at 1440 × 900 and device scale 1. Reloaded each view before doubling computed font sizes in pixels.

All 24 views fit the viewport. The opening, expanded Indiana and DC profiles and unemployment with sources open showed no horizontal overflow in the lead or project cards. The search SVG measured 18 × 18 pixels inside the 32 × 32 button. The project and source arrows rendered in the captures.

- The 320px Trends lead now fits its 271px area. The page measured 320px wide at doubled text, down from 332px.
- Each selected control matched its unconstrained width. The pair wraps when needed. At 320px with doubled text Washington and Indiana measured 234px and 149px. At normal text they measured 127px and 85px, as on the base revision. Tab from the first selector through Swap to the second and Home selected Alabama.
- Michigan replaced the second place from WA/IN, IN/OH and OH/IN in all six viewport and text combinations. When Ohio uses the vertical leader, Indiana moves left. Large desktop text lifts Indiana when neither badge is raised. The rounded MA, DC and RI anchors also worked from WA/IN. The 390px tap at (341, 258) selected Massachusetts.
- The RI anchor preserved DC/RI in all views. From RI/DC it swapped the pair at normal text and doubled desktop text. At doubled phone text the pair stayed RI/DC. The selector and Swap provide access.
- Enter opened the Indiana industry question at `?industry`. Back closed it and Forward reopened it. The BLS download at `/data/labor/2026-12-28.json` matched the [local JSON](../../data/labor/2026-12-28.json) in all six runs.
- At 390px the default opening showed the $720 rent gap and the r2 link showed $686. A local comparison search opened Ohio and Michigan. All 16 observed requests stayed local and the phrase was absent from URLs, bodies and referrers.

## Normal text captures

| r2 path after `#2026-12-r2/` | Phone | Desktop |
| --- | --- | --- |
| `WA/IN/Overview/rent` | [390](../design/screenshots/qa/review-opening-390.png) | [1440](../design/screenshots/qa/review-opening-1440.png) |
| `IN/US/Overview/income?industry` | [390](../design/screenshots/qa/review-profile-390.png) | [1440](../design/screenshots/qa/review-profile-1440.png) |
| `WA/IN/Trends/unemployment?sources` | [390](../design/screenshots/qa/review-trends-390.png) | [1440](../design/screenshots/qa/review-trends-1440.png) |

## Verification limits

The focused atlas, edition, map and profile tests passed 28 of 28. Lint, typecheck and production build passed. pnpm reported an ignored esbuild install script. The installed binaries ran the checks directly.

The topic strip can still scroll horizontally with enlarged text. Map borders remain approximate. Other browsers, all pair combinations, physical devices and reader outcomes remain untested. The candidate stays in review.

## Follow-up at 6ec8688

The final change moves the enlarged DC badge left and resolves touches on a selected dot to its own state. All eight map tests passed. A read-only Next dev Chromium replay after the change passed 80 of 80 taps across both December editions, both phone widths and both text sizes. This resolves the RI/DC exception above. The six captured routes do not use that pair.
