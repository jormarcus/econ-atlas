# Frosted map hit coverage

Audit · 2026-12-28 UTC · [Plan 004](../plans/archive/004_state-comparison.plan.md) · base `4bfe65d885f0db6f74c4390d6f13cb142a239093`

The [owner’s review](../product/decisions.md) recorded 51 successful anchors at 390 CSS pixels. This audit checked those anchors at three sizes, tested pin pairs and sampled the artwork between anchors. The acceptance checks follow the [delivery queue](../plans/README.md). A visitor should be able to choose a place by name, see both pins and use a map tap to change the second place. The map still needs physical device review.

## Sources and reproduction

The reference is the [frosted PNG](../../public/frosted.png) committed on 2026-12-28. Its 1671 × 941 pixels match the SVG viewBox. The [regions](../../src/regions.json) give one anchor and one polygon per place. The [page](../../src/app/page.tsx) paints them in file order. The last matching polygon wins. The [styles](../../src/app/globals.css) let clicks pass through pin labels and add a stroke on hover. The [selection logic](../../src/atlas.ts) swaps the pair when the first place is tapped.

I inspected the PNG at native resolution and checked the live overlay in headless Chromium 156 on Linux with Playwright, touch enabled, device scale 1 and default text size. The app ran locally with external requests blocked. Start at `/` with a fresh page and no scroll. Use Washington and Indiana unless the row specifies a different pair. For touch checks, start a fresh page for each tap to avoid a previous hover stroke affecting the target.

All pairs of numbers below are x, y from the top left. Viewport coordinates are CSS pixels. Artwork coordinates are in the SVG frame. To reproduce at another size, transform the artwork point with `new DOMPoint(x, y).matrixTransform(document.querySelector("#hit").getScreenCTM())`. Use the inverse matrix to locate a viewport point on the PNG.

| Viewport | SVG left, top | SVG width × height |
| --- | --- | --- |
| 320 × 640 | 5.094, 207.984 | 309.828 × 174.469 |
| 390 × 844 | 6.203, 189.516 | 377.609 × 212.641 |
| 1440 × 900 | 12.328, 237.578 | 833.281 × 469.250 |

## Coverage

At each size, `document.elementFromPoint` returned the intended polygon at all 51 exact anchors. The image and overlay had matching bounds. Using both selectors, I checked all 1,275 unordered pairs of distinct states and DC at each size. Each pair showed two pins. No pin rectangles intersected or extended past the viewport sides. The check used the first place in file order on the left and excluded the US, which has no polygon. It measured label boxes and excluded shadows, dots and leaders.

At 320 × 640, nine rounded anchors selected the intended second place on emulated taps. These were DC (268, 281), Delaware (272, 281), Rhode Island (283, 267), Connecticut (279, 267), Vermont (272, 258), New Hampshire (277, 258), Massachusetts (280, 264), New Jersey (273, 273) and Maryland (266, 279). Tapping Washington at (67, 249) swapped the pair. DC and Rhode Island also worked at 390 × 844 at (327, 279) and (345, 262).

## Reproducible findings

Mouse clicks at 1440 × 900, starting from the opening pair. Artwork coordinates are rounded to the nearest pixel.

| Viewport point | Artwork point | Visible feature and result |
| --- | --- | --- |
| 167, 362 | 310, 250 | The point lies on the blue Washington face above the turquoise Oregon face. Both polygons cover it. Oregon wins. |
| 110, 569 | 196, 665 | The white Alaska face has no target here. Indiana stays selected. |
| 307, 599 | 591, 725 | Background above the large Hawaii island selects Hawaii. The single polygon spans the inset. |
| 312, 467 | 601, 460 | The red side of the Colorado piece falls in a gap. Indiana stays selected. At artwork x 600, the SVG hits Colorado at y 458 and New Mexico at y 464. |

Other overlaps illustrate the paint order. At artwork (1038, 260) Michigan wins over Wisconsin. DC wins over Maryland at (1426, 395) and Virginia at (1412, 400). The DC rectangle is a callout. Its 18 × 15 artwork units cover about 3.3 × 2.8 CSS pixels at 320 × 640.

**Touch and labels.** With DC first and Rhode Island second, the raised RI label and the DC label remain legible. Tapping the center of the DC label selects New Jersey at (268, 271) on the 320 screen and (327, 265) on the 390 screen. Both points return Pennsylvania in a direct point lookup. Chromium dispatched the clicks to New Jersey at (273, 272) and (332, 264) respectively. The raised RI label centers at (283, 229) and (345, 220) leave the pair unchanged. At 1440 × 900, tapping the DC label center (720, 408) selects Maryland and the RI label center (761, 342) selects Maine.

With the opening pair at 390 × 844, the rounded Massachusetts anchor (341, 258) returns Massachusetts in a point lookup. A fresh tap selected Connecticut and dispatched the click at (339, 263). At 320 × 640 a four-pixel move from the DC anchor (268, 281) to (272, 281) selects Delaware. The named selectors provide an alternative for these small targets.

## Offline checks and limits

Run `node --import tsx --test tests/map.test.ts` with the locked dependencies installed. The [tests](../../tests/map.test.ts) pin the artwork digest, verify the rendered SVG and initial pins, and use nonzero winding to check the polygons. They cover exact anchors, rounded points at the measured sizes, overlap precedence, gaps, pin pass-through styles and selection. Known misses are recorded as current behavior so a change prompts review. Recheck the reference image and samples together when updating the artwork or hit areas.

The tests model a single point before browser touch adjustment. The browser checks were separate. The PNG has shading, bevels and shadows with no per-state pixel masks. The samples describe visible features and observed hits. They give no geographic boundary or area accuracy estimate. Full seams, physical phones, other engines, enlarged text, keyboard use, reader outcomes and responsive performance remain unverified here.
