import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import National from "../src/app/National";
import assert from "node:assert/strict";
import { test } from "node:test";
import { compare, edition, link, parse, placeView, withRanking } from "../src/atlas";
import { search } from "../src/search";

test("national searches restore source details without creating comparisons", () => {
  for (const [term, indicator] of [
    ["GDP", "gdp"], ["US real GDP growth", "gdp"], ["inflation", "cpi"],
    ["CPI-U", "cpi"], ["consumer prices", "cpi"], ["wages", "earnings"],
    ["average hourly earnings", "earnings"], ["hourly pay", "earnings"],
  ]) {
    const [result] = search(term, placeView());
    assert.equal(result.view.indicator, indicator);
    assert.deepEqual(parse(link(result.view)), result.view);
    assert.equal(compare(result.view, "OH").indicator, undefined);
    if (indicator !== "gdp") assert.deepEqual(search("Ohio " + term, placeView()), []);
    assert.deepEqual(search("OH vs MI " + term, placeView()), []);
    assert.deepEqual(search(term, placeView("US", edition)), []);
  }
});

test("price levels, earnings and national-only detail have separate contexts", () => {
  assert.ok(search("prices", placeView()).some((r) => r.view.id === "prices"));
  assert.equal(search("US inflation", placeView("IN"))[0].view.a, "US");
  assert.deepEqual(search("real wages", placeView()), []);
  for (const view of [placeView("IN"), placeView("US", edition), compare(placeView(), "OH")])
    assert.deepEqual(parse(link(view) + "?indicator=gdp"), view);
});

test("a state search needs an explicit national request to switch context", () => {
  const ohio = placeView("OH");
  assert.deepEqual(search("inflation", ohio), []);
  assert.equal(search("national GDP", ohio)[0].view.indicator, "gdp");
  assert.deepEqual(search("inflation", compare(ohio, "MI")), []);
});

test("national detail exposes dated evidence and distinguishes levels from changes", () => {
  Object.assign(globalThis, { React });
  const detail = (selected: "gdp" | "cpi" | "earnings") =>
    renderToStaticMarkup(React.createElement(National, { selected }));
  const gdp = detail("gdp");
  assert.match(gdp, /Q3 2025 – Q3 2026/);
  assert.match(gdp, /\+2\.3%/);
  assert.match(gdp, /\$33\.07 trillion/);
  assert.match(gdp, /2026-12-23/);
  assert.match(gdp, /A191RX/);
  assert.match(gdp, /<h2>Real GDP growth over time<\/h2>/);
  assert.match(gdp, /Q3 2020<\/span>.*gdp-growth-loss.*>-1\.4%<\/strong>/);
  assert.match(gdp, /Q3 2026<\/span>.*gdp-growth-gain.*>\+2\.3%<\/strong>/);
  assert.equal(gdp.match(/class="gdp-growth-track"/g)?.length, 7);
  const prices = detail("cpi");
  assert.match(prices, /\+3\.7%/);
  assert.match(prices, /CUUR0000SA0/);
  assert.match(prices, /2026-12-10/);
  const pay = detail("earnings");
  assert.match(pay, /\+3\.0%/);
  assert.match(pay, /Nov 2025 – Nov 2026 · Preliminary/);
  assert.match(pay, /2026-12-04/);
  assert.match(pay, /CES0500000003/);
  assert.match(pay, /before inflation/);
  assert.match(pay, /does not measure purchasing power/);
  assert.doesNotMatch(prices + pay, /gdp-growth-track/);
});

test("rankings take precedence over previously opened national details", () => {
  const gdp = search("GDP", placeView())[0].view;
  const cpi = search("CPI", placeView())[0].view;
  const ranked = withRanking(gdp, "high");
  for (const view of [
    ranked, withRanking(ranked, "low"),
    ...search("Which states spend the most on education?", cpi).map(r => r.view),
    ...search("affordability", cpi).map(r => r.view),
  ]) {
    assert.ok(view.ranking);
    assert.equal(view.indicator, undefined);
    assert.deepEqual(parse(link(view)), view);
  }
  assert.deepEqual(parse(link(gdp) + "&high"), ranked);
  assert.deepEqual(parse(link(gdp)), gdp);
});
