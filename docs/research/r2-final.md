# December r2 browser review

Tested `677ffb5d110a571bd6b5b2b7257c68b3e1adf102` against [Plan 004](../plans/004-delivery.md) and the [map follow-up](map-followup.md). Linux headless Chromium 156.0.8078.79, Playwright, local Next 15.5.29 development server, device scale 1, reduced motion and external browser requests blocked. Used touch at 320 × 640 and 380, 381, 390, 600 and 850 × 844, plus mouse at 1440 × 900. For enlarged text, doubled computed font sizes in pixels after rendering. All dimensions are CSS pixels.

## Captures

Full-page PNGs from the [dated candidate](../../data/2026-12-r2/README.md). The opening shows 2025 ACS rent and the overlapping rent-share estimates. The profile shows 2025 QCEW and ACS context. Trends identifies the November 2025–26 BLS comparison and the preliminary state endpoint.

| Route | Normal | Doubled |
| --- | --- | --- |
| `#2026-12-r2/WA/IN/Overview/rent` | [1440](../design/screenshots/qa/final-opening-1440.png) · [390](../design/screenshots/qa/final-opening-390.png) | [390 before Michigan tap](../design/screenshots/qa/final-michigan-390-double.png) |
| `#2026-12-r2/IN/US/Overview/income` | [1440](../design/screenshots/qa/final-profile-1440.png) · [390](../design/screenshots/qa/final-profile-390.png) | [390](../design/screenshots/qa/final-profile-390-double.png) |
| `#2026-12-r2/WA/IN/Trends/unemployment` | [320](../design/screenshots/qa/final-trends-320.png) | Checked in browser |

## Map and keyboard

Transformed the first coordinate pair of each [region](../../src/regions.json) through the SVG screen matrix and rounded to viewport pixels. Restored WA/IN between presses and checked the resulting hash. At normal text, **49/49** unselected anchors selected the intended second place at each of 320 and 390.

Michigan and Massachusetts each passed at all six mobile widths in both sizes. The Indiana leader measured 28 px through 390, 30 px at 600 and 42.5 px at 850. At 390 the additional Massachusetts press at (341, 258) selected MA.

At `#2026-12-r2/DC/RI/Overview/rent`, both badge centers and the RI anchor preserved the pair across all 14 views. The exposed DC dot, two pixels below the rounded anchor, swapped the pair. The exact DC anchor sometimes preserved it. From the first selector, Tab reached Swap, Enter restored DC/RI, then Tab and Home selected Alabama on the right.

**Desktop exception.** At 1440 Michigan worked at normal size. With doubled text, the Indiana badge covered the Michigan anchor at (605, 371). Two clicks preserved WA/IN. The [leader rule](../../src/app/globals.css) ends at 850.

## Profile and overflow

The [jobs and poverty region](../../src/app/ProfileContext.tsx) rendered as a left-aligned block across the full inner width of the comparison panel in every view. At 320, 380, 381, 390, 600, 850 and 1440 its rounded widths were 271, 327, 328, 337, 534, 769 and 511 px respectively at both sizes. The region had zero horizontal overflow. At doubled 390 the headings, paragraphs, details and rates each fit the 305 px inner column.

Document scroll width matched viewport width on the opening, profile and DC/RI in all views and on normal 320 Trends. With doubled text the topic strip scrolls internally at 381, 390, 600 and 1440. The 390 captures show truncated selector names and some figures wrapping across lines.

**Trends exception.** At doubled 320 the unemployment heading needed 307 px in a 271 px column. The document measured 332 px against a 320 px viewport. The heading text reached x=331.6. A fresh load reproduced the overflow.

All 18 focused map, profile and edition tests passed with `node --import tsx --test tests/map.test.ts tests/profile.test.ts tests/edition.test.ts`. Typecheck passed with `tsc --noEmit --incremental false`. This review covers Chromium anchors and the listed routes. Full boundaries, other engines, physical devices and reader outcomes remain open.
