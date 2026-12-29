import assert from "node:assert/strict";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { test } from "node:test";
import { compare, edition, link, parse, placeView, states, withRanking } from "../src/atlas";
import { search } from "../src/search";
import data from "../data/state-gdp/2026-12-23/summary.json";
import StateOutput from "../src/app/StateOutput";

test("every current state profile has GDP data", () => {
  assert.deepEqual(Object.keys(data.places).sort(), [...states].sort());
  assert.equal(data.places.IN.nominalMillions, 581319.6);
  assert.equal(data.places.IN.realGrowth, 2);
  assert.deepEqual(data.places.IN.industries[0], { name: "Manufacturing", share: 25 });
  assert.equal(data.places.DC.withheld, 14);
  assert.equal(data.places.DC.realGrowth, -0.1);
});

test("state output searches use state context and round-trip", () => {
  const indiana = { ...placeView("IN"), output: true };
  for (const [query, start] of [
    ["Indiana GDP", placeView()],
    ["GDP in IN", placeView()],
    ["GDP", placeView("IN")],
    ["industry output", placeView("IN")],
  ] as const) {
    const [result] = search(query, start);
    assert.deepEqual(result.view, indiana);
    assert.equal(link(result.view), "#2026-12-r2/IN/profile/Trends/jobs?output");
    assert.deepEqual(parse(link(result.view)), result.view);
  }
  assert.equal(search("DC GDP", placeView())[0].view.a, "DC");
  assert.equal(search("US GDP", placeView("IN"))[0].view.indicator, "gdp");
  assert.equal(search("national GDP", placeView("IN"))[0].view.indicator, "gdp");
  assert.deepEqual(search("IN vs OH GDP", placeView()), []);
  assert.deepEqual(search("GDP", placeView("IN", edition)), []);
});

test("GDP deep links leave earlier editions and comparisons intact", () => {
  const state = placeView("IN");
  const comparison = compare({ ...state, output: true }, "OH");
  for (const view of [comparison, placeView(), placeView("IN", edition)]) {
    assert.deepEqual(parse(link(view) + "?output"), view);
  }
  const ranked = withRanking({ ...state, output: true }, "high");
  assert.equal(ranked.output, undefined);
  assert.equal(parse(link(ranked) + "&output").output, undefined);
});

test("GDP history renders exact dates and rates alongside the diverging bars", () => {
  Object.assign(globalThis, { React });
  const html = renderToStaticMarkup(React.createElement(StateOutput, { code: "IN" }));
  assert.match(html, /aria-label="Change in real GDP by year"/);
  assert.match(html, /Q3 2020<\/span>.*state-growth-loss.*>-1\.0%<\/strong>/);
  assert.match(html, /Q3 2026<\/span>.*state-growth-gain.*>\+2\.0%<\/strong>/);
  assert.equal(html.match(/class="state-growth-track"/g)?.length, 7);
  const selected = renderToStaticMarkup(React.createElement(StateOutput, { code: "IN", gdpYear: 2020 }));
  assert.match(selected, /id="gdp-year-2020" aria-current="true" tabindex="-1"/);
  assert.equal(selected.match(/aria-current="true"/g)?.length, 1);
});
