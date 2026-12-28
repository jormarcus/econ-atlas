# Map follow-up

[Plan 004, tasks D and H](../plans/004-delivery.md) · base `e71a0b1cc0ca31dfb1db28629b686fcfac5f99e5` · [artwork audit](map-coverage.md) · [badge regression](pin-regression.md)

Keep the approved frosted image, Washington and Indiana opening, selectors and local search. The acceptance checks for this pass are the Massachusetts tap, protected badges, exposed dots, keyboard selection, anchor coverage and the four sampled artwork mismatches. Keep the existing comparison if a press starts inside a badge. Revisit the changes if a neighboring anchor loses access or a badge starts changing the pair.

## Touch and keyboard

Headless Chromium 156.0.8078.79 on Linux, Playwright, device scale 1, local Next development server with external requests blocked. Used mobile touch at 320 × 640 and 390 × 844 and a mouse at 1440 × 900. Firefox and WebKit were absent. Both Playwright downloads returned HTTP 403 from the Cloud network.

At 390 × 844 on the opening pair, a fresh tap at (341, 258) dispatched pointerdown to CT. The SVG polygon under that point was MA. Chromium dispatched the click to CT at (339, 263). The base selected Connecticut. With the change, the same events selected Massachusetts. The rounded MA anchor also selected Massachusetts at 320 and on desktop.

The [map](../../src/app/page.tsx) checks rounded badge backgrounds first. For a touch outside them, it reads the actual polygon with `elementFromPoint` at pointerdown. A matching pointer click consumes that result once. Cancellation clears it. Mouse clicks, unmatched events and touches without a polygon at the press use the clicked polygon. The selected dot keeps the browser's target within four CSS pixels of its center. At 320 a press at (268, 281) hits VA under the DC dot, and Chromium moves the click to DC at (268, 279). Using the original polygon there would replace RI with VA instead of swapping.

At `/#DC/RI/Overview/rent` both badge centers preserved DC/RI in all six views. The RI anchor kept the pair and the exposed DC dot swapped it. Starting on the first selector, Tab reached Swap, Enter swapped back, then Tab and Home selected Alabama on the right. For enlarged text, doubled each element's computed font size in pixels and centered the map vertically.

| View | Default | Doubled |
| --- | --- | --- |
| 320 | [Capture](../design/screenshots/qa/map2-320.png) | [Capture](../design/screenshots/qa/map2-320-double.png) |
| 390 | [Capture](../design/screenshots/qa/map2-390.png) | [Capture](../design/screenshots/qa/map2-390-double.png) |
| 1440 | [Capture](../design/screenshots/qa/map2-1440.png) | [Capture](../design/screenshots/qa/map2-1440-double.png) |

The three default captures and doubled desktop capture match the earlier PNGs byte for byte. With RI raised, the [mobile styles](../../src/app/globals.css) move the growing DC badge right by up to 30 pixels and connect it to its dot. This exposes RI at doubled text. The long selector names still truncate at doubled phone text.

## Anchors and artwork

Transformed the first coordinate pair of each [region](../../src/regions.json) with the SVG screen matrix and rounded to CSS pixels. All 51 points returned their own polygon via `elementFromPoint` in each of the six views. This lookup passes through labels. With the opening pair restored between taps, 49 of 49 unselected anchors changed the second place at 390 and 48 of 49 at 320. At 320 the Indiana badge covers Michigan's point (225, 266). The click reached MI but badge protection kept Indiana. The Michigan selector provides access.

In the follow-up at `5f4a491`, a leader lifts Indiana on maps up to 380 pixels wide when the pair has no other raised pin. An independent Chromium replay selected all 49 unselected anchors at 320 and all 49 at 390. A follow-up at 381 pixels and with doubled text at 390 exposed additional obstruction. The candidate now applies the lift through 850 pixels and scales it with the mobile map.

Replayed the four desktop mouse samples from the earlier audit against the [PNG](../../public/frosted.png). Coordinates below are viewport pixels. The changes follow visible faces and bevels.

| Point | Outcome | Adjustment |
| --- | --- | --- |
| 167, 362 | Washington | Shared WA/OR edge follows the blue lower lip. |
| 110, 569 | Alaska | Extended the western outline over the white face. |
| 307, 599 | Background, pair preserved | Tightened the Hawaii outline around the islands. |
| 312, 467 | Colorado | Extended the red lower edge toward New Mexico. |

The Hawaii polygon still bridges some water between islands. Small gaps, overlaps and shadows remain possible elsewhere. The tests retain the Michigan/Wisconsin overlap, DC callout and lake sample. The overlay approximates this artwork. Physical phones, other engines, intermediate text sizes, all pair combinations, full seams and reader outcomes remain open.

Run `node --import tsx --test tests/map.test.ts` for the [focused checks](../../tests/map.test.ts). They cover the artwork digest, SVG order, anchors, sampled seams and press handling. The browser runs above exercised actual event dispatch separately.
