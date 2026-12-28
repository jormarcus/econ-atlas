# Selected map labels · 2026-12-28

[Plan 004](../plans/active/004_state-comparison.plan.md) and the [2026-12-28 review](../product/decisions.md) call for a stable comparison when a reader touches a selected label. A tap on an exposed polygon should still replace the second place. Keep both selectors and the keyboard path available.

The audit described a raised DC label. In [MapPanel](../../src/app/page.tsx) the northern label rises, so RI has the leader in this pair. Both labels need protection. The [badge styles](../../src/app/globals.css) let the rounded label receive input and pass pointer events through the leader and dot. The span stops click propagation without adding a control. Chromium redirected a tap near RI's lower edge to Maine at 320 pixels when testing the CSS change alone.

## Reproduce

1. Run `pnpm install --frozen-lockfile` and `pnpm dev`. Open `/#2026-12/DC/RI/Overview/rent` on the local server. Wait for both labels and the map image.
2. Use Chromium with touch enabled at 320 × 800 and 390 × 844 CSS pixels. Repeat at 1440 × 1000 with mouse and touch. Test the center and a point one pixel inside each of the four edges of each badge. Check both selectors and the URL after every input. Expect DC followed by RI throughout.
3. Repeat after doubling each HTML element's computed font size in document order. This tests text enlargement with fixed map geometry. Reload to restore normal sizes.
4. Use the first coordinate pair in each [region](../../src/regions.json). Scale x by the rendered SVG width divided by 1671 and y by its height divided by 941. Add the SVG's viewport origin. At each point check `document.elementFromPoint` for the matching polygon or a badge visibly covering it. Tap exposed anchors including RI and Texas. Texas should replace RI. Restore the link between checks.
5. Focus the first selector, Tab to Swap places, press Enter, then Tab to the second selector and press End. Expect reversed places followed by a new second place.

## Results

Playwright used Chromium 156.0.8078.79 on Linux with touch emulation and device scale factor 1. At base `b11c0db03abd5c7c68dce998ea7d37ff1b732639`, tapping DC's center selected New Jersey at 320 and swapped the pair at 390. A desktop click selected Maryland. With the fix, all ten badge points passed at each width at both text sizes. Keyboard checks and Texas selection passed. Full-page images matched pixel for pixel when restoring the original pointer styling.

At normal size, 46 of 51 anchor points at 320 and 47 of 51 at both 390 and 1440 hit their polygons. The badges covered NJ, MD and DE at all widths, PA at both phone widths, CT at 320 and ME at 1440. At double text size the DC badge also covered RI's anchor on both phones. Use the selectors for covered points.

At 320, the DC dot center hit the DC polygon in the point check and with a mouse. Chromium sent the emulated touch to the badge at that boundary, leaving the pair unchanged. With the original pointer styling the same tap swapped the pair. The exposed RI anchor received a polygon click at both phone widths. These checks cover sampled points. Physical devices, other browsers and complete polygon boundaries remain unverified.

[320 phone](../design/screenshots/qa/pins-320.png) · [390 phone](../design/screenshots/qa/pins-390.png) · [Desktop](../design/screenshots/qa/pins-1440.png)

The screenshots use the [December 2026 snapshot](../../data/README.md), including 2024 ACS rent and burden and October 2026 payroll trends. The map uses the approved frosted image and approximate hand-drawn polygons. This check covered interaction and rendering.
