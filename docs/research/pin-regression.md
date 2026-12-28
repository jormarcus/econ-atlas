# Selected map badges

Cloud check · 2026-12-28 UTC · base `a89a8e14cf6263198353fe44dbd72ddc0c7bbf2c`

The [Plan 004 delivery register](../plans/004-delivery.md) records the 320px DC failure with the shield in `932c4eb`. The [map audit](map-coverage.md) records the original tap-through. For this retry, keep the original artwork, polygon targets and selectors. A press inside a selected label should preserve the pair. Exposed dots, the leader and the space outside rounded corners should retain normal polygon behavior. Hold layout and boundary changes for separate review.

## Browser results

Headless Chromium 156.0.8078.79 on Linux with Playwright, device scale 1. Start a fresh page at `/#DC/RI/Overview/rent` for each tap. Use mobile touch at 320 × 640 and 390 × 844, mouse at 1440 × 900. For doubled text, double each element's computed font size in pixels and center the map in the viewport. The [page](../../src/app/page.tsx) uses the [region anchors](../../src/regions.json) on the [frosted image](../../public/frosted.png). The [styles](../../src/app/globals.css) keep the pins transparent to pointer events.

All six captures matched the base PNGs byte for byte. Both label centers preserved DC/RI in every run. The exposed DC dot swapped the pair and the RI dot retained it with RI as the click target. At both phone widths, a DC label tap followed immediately by a DC dot tap also swapped the pair. With doubled desktop text, Tab reached Swap, Enter swapped the pair and Tab then Home changed the second selector to Alabama.

| Capture | DC label | RI label | DC dot | RI dot |
| --- | --- | --- | --- | --- |
| [320](../design/screenshots/qa/pins-320.png) | 268, 271 | 283, 229 | 268, 281 | 283, 265 |
| [390](../design/screenshots/qa/pins-390.png) | 327, 265 | 345, 220 | 327, 275 | 345, 257 |
| [1440](../design/screenshots/qa/pins-1440.png) | 720, 408 | 761, 342 | 720, 423 | 761, 384 |
| [320 doubled](../design/screenshots/qa/pins-320-double.png) | 268, 292 | 283, 250 | 268, 308 | 283, 292 |
| [390 doubled](../design/screenshots/qa/pins-390-double.png) | 327, 391 | 345, 346 | 327, 407 | 345, 388 |
| [1440 doubled](../design/screenshots/qa/pins-1440-double.png) | 720, 391 | 761, 325 | 720, 414 | 761, 374 |

Coordinates are viewport CSS pixels. At 320 the DC label press produced a New Jersey click at (273, 272). The exposed DC press produced a DC click at (268, 279), inside the label. The guard checks the original pointerdown against the rounded label and consumes the matching pointer ID at click. A new press replaces the previous record. Cancellation clears it. The [focused tests](../../tests/map.test.ts) exercise these paths, rounded corners and keyboard activation.

## Covered points and limits

These are rounded anchor coordinates inside the existing label backgrounds for DC/RI. Transform each region's first two numbers by the SVG screen matrix, round to the nearest CSS pixel and check the resulting point against the rounded badge. The DC anchor sits at the label's bottom edge. Rounding can put it inside, including (268, 279) at 320. The exposed dot extends below that edge. The raised RI label leaves its own dot exposed.

| View | Under DC | Under RI |
| --- | --- | --- |
| 320 | PA, CT, NJ, MD, DE, DC | None |
| 390 | PA, NJ, MD | None |
| 1440 | NJ, MD, DE | ME |
| 320 doubled | PA, NY, VT, NH, MA, CT, RI, NJ, MD, DE, DC | None |
| 390 doubled | PA, NY, VT, MA, CT, RI, NJ, MD, DE, DC | None |
| 1440 doubled | PA, NJ, MD, DE, DC | ME |

At doubled phone text the DC label covers the RI anchor. The named selectors remain available. With the opening pair at 390, the Massachusetts tap at (341, 258) still selected Connecticut at (339, 263). The test covers one pair and one browser engine. Physical phones, other engines, full boundary coverage and other pairs remain open.
