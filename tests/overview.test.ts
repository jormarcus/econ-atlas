import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MapPanel } from "../src/app/Atlas";
import { Measures } from "../src/app/Measures";
import {
  Labor,
  Directory,
  growth,
  mapLayer,
  matchingStates,
  shade,
} from "../src/app/Labor";
import { leadingIndustries } from "../src/industries";
import {
  catalog,
  compare,
  edition,
  link,
  parse,
  places,
  placeView,
  review,
  states,
  unavailableEdition,
  value,
  type View,
} from "../src/atlas";
import { search } from "../src/search";
import { profileFor } from "../src/profile";
import snapshot from "../data/2026-12-r2/snapshot.json";
import bls from "../data/labor/2026-12-28.json";
import gdp from "../data/state-gdp/2026-12-23/summary.json";
import history from "../data/state-gdp/2026-12-23/growth-history.json";
import breakdown from "../data/state-gdp/2026-12-23/industry-breakdown.json";
import { gdpSectors } from "../src/state-gdp";

Object.assign(globalThis, { React });
const root = parse("");
function labor(code: string) {
  return renderToStaticMarkup(
    React.createElement(Labor, { view: placeView(code) }),
  );
}

test("the national lead uses direct November endpoints and distinguishes preliminary rates", () => {
  assert.deepEqual(root, placeView());
  assert.equal(value("US", "count", review), (159209 - 158449) * 1000);
  assert.equal(value("US", "unemployment", review), -0.5);
  const html = labor("US");
  assert.match(html, /760,000 more payroll jobs/);
  assert.match(html, /fell from 4.5% to .*4.0%/);
  assert.equal(html.match(/preliminary/g)?.length, 1);
  assert.match(html, /empsit.t17.htm/);
  assert.match(html, /empsit.t01.htm/);
  assert.equal(labor("DC").match(/preliminary/g)?.length, 2);
});

test("52 dated views reproduce the snapshot and all 51 map and text destinations agree", () => {
  const map = renderToStaticMarkup(
    React.createElement(MapPanel, { view: root, go: () => {} }),
  );
  const list = renderToStaticMarkup(
    React.createElement(Directory, { view: root }),
  );
  assert.equal(states.length, 51);
  for (const [k, p] of Object.entries(snapshot.places)) {
    const v = placeView(k);
    assert.deepEqual(parse(link(v)), v);
    assert.deepEqual(search(places[k].name, root)[0]?.view, v, k);
    const rate = (100 * (p.jobsCurrent - p.jobsPrior)) / p.jobsPrior;
    const label = (rate > 0 ? "+" : "") + rate.toFixed(2) + "%";
    assert.equal(growth(k, review), label);
    assert.ok(labor(k).includes(label));
    if (k === "US") continue;
    assert.ok(
      map.includes(
        'fill="' +
          shade(rate) +
          '"><title>' +
          p.name +
          " · " +
          label +
          "</title>",
      ),
      k,
    );
    assert.ok(
      list.includes(
        'href="' +
          link(v) +
          '"><span>' +
          p.name +
          "</span><b>" +
          label +
          "</b>",
      ),
      k,
    );
  }
});

test("the GDP map, directory, and destinations agree with every dated state GDP figure", () => {
  const view: View = { ...root, map: "gdp" };
  const layer = mapLayer(view);
  const map = renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
  const list = renderToStaticMarkup(React.createElement(Directory, { view }));
  assert.equal(link(view), "#2026-12-r2/US/profile/Trends/jobs?map=gdp");
  assert.deepEqual(parse(link(view)), view);
  assert.match(map, /Color map by/);
  assert.match(map, /BEA state GDP/);
  assert.match(map, /Q3 2025 – Q3 2026/);
  assert.doesNotMatch(map, /Preliminary/);
  assert.ok(list.includes(layer.period));
  assert.deepEqual(Object.keys(gdp.places).sort(), [...states].sort());
  for (const [code, row] of Object.entries(gdp.places)) {
    const label = (row.realGrowth > 0 ? "+" : "") + row.realGrowth.toFixed(1) + "%";
    const destination: View = { ...placeView(code), output: true };
    assert.deepEqual(layer.destination(code), destination);
    assert.deepEqual(parse(link(destination)), destination);
    assert.ok(map.includes('fill="' + shade(row.realGrowth, 1.5) + '"><title>' + places[code].name + " · " + label + "</title>"), code);
    assert.ok(list.includes('href="' + link(destination) + '"><span>' + places[code].name + "</span><b>" + label + "</b>"), code);
  }
});

test("the GDP map option stays in the current national overview", () => {
  const gdpView: View = { ...root, map: "gdp", indicator: "gdp", story: "AZ" };
  assert.deepEqual(parse(link(gdpView)), gdpView);
  for (const view of [placeView("US", edition), placeView("WA"), compare(root, "WA")]) {
    assert.equal(link({ ...view, map: "gdp" }), link(view));
    assert.deepEqual(parse(link(view) + "?map=gdp"), view);
    assert.equal(mapLayer({ ...view, map: "gdp" }).gdp, false);
  }
  assert.equal(mapLayer(root).gdp, false);
  assert.equal(mapLayer(gdpView).reading("DC"), "-0.1%");
  assert.equal(mapLayer(gdpView).reading("missing"), "Unavailable");
});

test("every historical map and list route to the matching profile growth reading", () => {
  for (const [index, year] of history.years.entries()) {
    const isLatest = index === history.years.length - 1;
    const view: View = { ...root, map: "gdp", ...(!isLatest && { gdpYear: year }) };
    const map = renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
    const list = renderToStaticMarkup(React.createElement(Directory, { view }));
    const layer = mapLayer(view);
    assert.deepEqual(parse(link(view)), view);
    assert.ok(map.includes(`Q3 ${year - 1} – Q3 ${year}`));
    assert.ok(list.includes(layer.period));
    assert.match(map, /GDP year/);
    for (const [code, values] of Object.entries(history.places)) {
      const rate = values[index];
      const label = (rate > 0 ? "+" : "") + rate.toFixed(1) + "%";
      const target: View = { ...placeView(code), output: true, ...(!isLatest && { gdpYear: year }) };
      assert.equal(layer.rateFor(code), rate, code);
      assert.equal(layer.reading(code), label, code);
      assert.ok(map.includes('fill="' + layer.fill(rate) + '"><title>' + places[code].name + " · " + label + "</title>"), code);
      assert.ok(list.includes('href="' + link(target).replaceAll("&", "&amp;") + '"><span>' + places[code].name + "</span><b>" + label + "</b>"), code);
      assert.deepEqual(layer.destination(code), target);
      assert.deepEqual(parse(link(target)), target);
    }
  }
});

test("GDP map years use the same color thresholds and unsupported years fall back", () => {
  const latest: View = { ...root, map: "gdp" };
  for (const year of history.years) {
    const layer = mapLayer({ ...latest, gdpYear: year });
    assert.equal(layer.fill(-13.2), layer.fill(-6));
    assert.equal(layer.fill(12.3), layer.fill(6));
    assert.notEqual(layer.fill(-6), layer.fill(-5.9));
    assert.notEqual(layer.fill(6), layer.fill(5.9));
    assert.equal(layer.fill(0), shade(0));
  }
  for (const year of [2019, 2026, 2027]) {
    assert.deepEqual(parse(link(latest) + "&year=" + year), latest);
  }
  for (const view of [root, placeView("US", edition), placeView("WA"), compare(root, "WA")]) {
    assert.deepEqual(parse(link(view) + "?year=2020"), view);
  }
});

test("GDP maps show the national reading and count growth across the 50 states and DC", () => {
  const panel = (view: View) => renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
  for (const [year, rate, outcomes] of [
    [2020, "-1.4%", "15 grew, 35 declined, and 1 showed 0.0% growth"],
    [2021, "+5.3%", "51 grew and 0 declined"],
    [2022, "+2.2%", "45 grew and 6 declined"],
    [2023, "+3.2%", "50 grew and 1 declined"],
    [2024, "+2.9%", "50 grew and 1 declined"],
    [2025, "+2.6%", "48 grew and 3 declined"],
    [2026, "+2.3%", "49 grew and 2 declined"],
  ] as const) {
    const html = panel({ ...root, map: "gdp", gdpYear: year });
    assert.ok(html.includes(`<strong>US real GDP ${rate}</strong> <span>Q3 ${year - 1} – Q3 ${year}</span>`));
    assert.ok(html.includes(`Across the 50 states and DC, ${outcomes}.`));
  }
  for (const view of [root, placeView("US", edition), compare(root, "WA")]) {
    assert.doesNotMatch(panel(view), /gdp-map-summary/);
  }
});

test("the industry map and directory show each sector's state GDP share or withheld status", () => {
  for (const [sector, name] of gdpSectors) {
    const view: View = { ...root, map: "industry", sector };
    const map = renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
    const list = renderToStaticMarkup(React.createElement(Directory, { view }));
    const layer = mapLayer(view);
    assert.deepEqual(parse(link(view)), view);
    assert.match(map, /Share of GDP · Q3 2026/);
    assert.doesNotMatch(map, /GDP year|gdp-map-summary/);
    for (const code of Object.keys(gdp.places) as (keyof typeof gdp.places)[]) {
      const values = [...gdp.places[code].industries, ...breakdown[code].industries];
      const entry = values.find((row) => row.name === name);
      const destination: View = { ...placeView(code), output: true, sector };
      const reading = entry ? `${entry.share.toFixed(1)}%` : "Withheld";
      assert.equal(entry === undefined, (breakdown[code].withheld as string[]).includes(name));
      assert.equal(layer.rateFor(code), entry?.share ?? NaN);
      assert.equal(layer.reading(code), reading);
      assert.equal(layer.fill(layer.rateFor(code)) === "url(#missing)", !entry);
      assert.deepEqual(layer.destination(code), destination);
      assert.deepEqual(parse(link(destination)), destination);
      assert.ok(map.includes(`<title>${places[code].name} · ${reading}</title>`), `${code} ${sector}`);
      assert.ok(list.includes(`href="${link(destination).replaceAll("&", "&amp;")}"><span>${places[code].name}</span><b>${reading}</b>`));
    }
  }
});

test("industry links default to manufacturing and stay in supported views", () => {
  const manufacturing = parse(link(root) + "?map=industry&sector=unsupported&year=2020");
  assert.deepEqual(manufacturing, { ...root, map: "industry", sector: "31-33" });
  const layer = mapLayer(manufacturing);
  assert.equal(layer.reading("IN"), "25.0%");
  assert.equal(layer.reading("DC"), "Withheld");
  assert.equal(mapLayer({ ...manufacturing, sector: "21" }).reading("DC"), "0.0%");
  assert.equal(layer.fill(0), layer.fill(1.9));
  for (const threshold of [2, 5, 10, 20]) {
    assert.notEqual(layer.fill(threshold - 0.1), layer.fill(threshold));
  }
  for (const view of [placeView("US", edition), placeView("WA"), compare(root, "WA")]) {
    assert.deepEqual(parse(link(view) + "?map=industry&sector=21"), view);
  }
});

test("the rent burden layer shows all 51 ACS estimates and links to Housing", () => {
  const view: View = { ...root, map: "burden" };
  const layer = mapLayer(view);
  const map = renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
  const list = renderToStaticMarkup(React.createElement(Directory, { view }));
  assert.equal(link(view), "#2026-12-r2/US/profile/Trends/jobs?map=burden");
  assert.deepEqual(parse(link(view)), view);
  assert.deepEqual(parse(link({ ...view, indicator: "gdp" })), { ...view, indicator: "gdp" });
  assert.match(map, /Rent share of household income · 2025/);
  assert.match(map, /Census ACS · B25071/);
  assert.match(map, /90% margins of error in percentage points/);
  assert.doesNotMatch(map, /GDP year|Preliminary/);
  for (const code of states) {
    const { burden, burdenError } = snapshot.places[code as keyof typeof snapshot.places];
    const target = { ...placeView(code), tab: "Housing", id: "burden" };
    const percent = `${burden.toFixed(1)}%`;
    assert.equal(layer.rateFor(code), burden);
    assert.equal(layer.reading(code), percent);
    assert.deepEqual(layer.destination(code), target);
    assert.deepEqual(parse(link(target)), target);
    assert.ok(map.includes(`fill="${layer.fill(burden)}"><title>${places[code].name} · ${percent}</title>`), code);
    assert.ok(list.includes(`<a href="${link(target)}"><span>${places[code].name}</span><span class="rent-reading"><b>${percent}</b><span>±${burdenError.toFixed(1)} pp</span>`), code);
  }
  for (const threshold of [26, 28, 30, 32]) {
    assert.notEqual(layer.fill(threshold - 0.1), layer.fill(threshold));
  }
  assert.equal(layer.fill(NaN), "url(#missing)");
  for (const other of [placeView("US", edition), placeView("WA"), compare(root, "WA")]) {
    assert.equal(link({ ...other, map: "burden" }), link(other));
    assert.deepEqual(parse(link(other) + "?map=burden"), other);
  }
});

test("the monthly rent layer shows all 51 ACS estimates and margins in dollars", () => {
  const view: View = { ...root, map: "rent" };
  const layer = mapLayer(view);
  const map = renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
  const list = renderToStaticMarkup(React.createElement(Directory, { view }));
  assert.equal(link(view), "#2026-12-r2/US/profile/Trends/jobs?map=rent");
  assert.deepEqual(parse(link({ ...view, indicator: "cpi" })), { ...view, indicator: "cpi" });
  assert.match(map, /Median monthly rent · 2025/);
  assert.match(map, /Census ACS · B25064/);
  assert.match(map, /90% margins of error in dollars per month/);
  assert.doesNotMatch(map, /B25071|percentage points/);
  for (const code of states) {
    const { rent, rentError } = snapshot.places[code as keyof typeof snapshot.places];
    const target = { ...placeView(code), tab: "Housing", id: "rent" };
    const amount = `$${rent.toLocaleString("en-US")}`;
    assert.equal(layer.rateFor(code), rent);
    assert.equal(layer.reading(code), amount);
    assert.deepEqual(layer.destination(code), target);
    assert.deepEqual(parse(link(target)), target);
    assert.ok(map.includes(`fill="${layer.fill(rent)}"><title>${places[code].name} · ${amount}</title>`), code);
    assert.ok(list.includes(`<a href="${link(target)}"><span>${places[code].name}</span><span class="rent-reading"><b>${amount}</b><span>±$${rentError}</span>`), code);
  }
  for (const threshold of [1100, 1300, 1500, 1800]) {
    assert.notEqual(layer.fill(threshold - 1), layer.fill(threshold));
  }
  for (const other of [placeView("US", edition), placeView("WA"), compare(root, "WA")]) {
    assert.equal(link({ ...other, map: "rent" }), link(other));
    assert.deepEqual(parse(link(other) + "?map=rent"), other);
  }
});

test("the unemployment map uses the November BLS rates and opens the rate detail", () => {
  const view: View = { ...root, map: "unemployment" };
  const layer = mapLayer(view);
  const map = renderToStaticMarkup(React.createElement(MapPanel, { view, go: () => {} }));
  const list = renderToStaticMarkup(React.createElement(Directory, { view }));
  const stateRates = new Map(bls.tables["laus.t01"].rows.map((row) => [row[0], Number(row.at(-1))]));
  assert.equal(stateRates.size, states.length);
  assert.equal(link(view), "#2026-12-r2/US/profile/Trends/jobs?map=unemployment");
  assert.deepEqual(parse(link({ ...view, indicator: "cpi" })), { ...view, indicator: "cpi" });
  assert.match(map, /Unemployment rate · November 2026/);
  assert.match(map, /Share of the civilian labor force that was unemployed/);
  assert.match(map, /State and DC rates are preliminary/);
  assert.match(list, /November 2026 · Preliminary/);
  assert.equal(layer.rateFor("US"), Number(bls.tables["empsit.t01"].rows[0].at(-1)));
  assert.match(map, /US unemployment 4\.0%/);
  assert.ok(map.includes(bls.tables["empsit.t01"].url));
  assert.equal(layer.source, bls.tables["laus.t01"].url);
  for (const code of states) {
    const rate = stateRates.get(places[code].name)!;
    const label = `${rate.toFixed(1)}%`;
    const target = { ...placeView(code), id: "unemploymentCurrent" };
    assert.equal(layer.rateFor(code), rate);
    assert.deepEqual(layer.destination(code), target);
    assert.deepEqual(parse(link(target)), target);
    assert.ok(map.includes(`fill="${layer.fill(rate)}"><title>${places[code].name} · ${label}</title>`), code);
    assert.ok(list.includes(`<a href="${link(target)}"><span>${places[code].name}</span><b>${label}</b>`), code);
    const profile = renderToStaticMarkup(React.createElement(Measures, { view: target, go: () => {}, peerSelector: null }));
    assert.ok(profile.includes(`id="selected-measure" tabindex="-1">Unemployment rate · ${label}</h3>`), code);
  }
  assert.equal(layer.reading("unknown"), "Unavailable");
  assert.equal(layer.fill(NaN), "url(#missing)");
  for (const threshold of [3, 3.5, 4, 4.5]) {
    assert.notEqual(layer.fill(threshold - 0.1), layer.fill(threshold));
  }
  for (const other of [placeView("US", edition), placeView("WA"), compare(root, "WA")]) {
    assert.deepEqual(parse(link(other) + "?map=unemployment"), other);
  }
  assert.equal(parse("#2026-12/IN/profile/Trends/unemploymentCurrent").id, "rent");
});

test("missing, unchanged and declining payrolls retain direct profiles", () => {
  const row = catalog(review).places.DC;
  const prior = row.jobsPrior;
  try {
    assert.match(growth("DC", review), /^-/);
    assert.notEqual(shade(-0.01), shade(0));
    row.jobsPrior = row.jobsCurrent;
    assert.match(labor("DC"), /same number/);
    assert.equal(growth("DC", review), "0.00%");
    row.jobsPrior = null;
    assert.equal(shade(value("DC", "jobs", review)), "url(#missing)");
    assert.equal(growth("DC", review), "Unavailable");
    assert.match(
      labor("DC"),
      /unavailable for District of Columbia.*See household income/,
    );
    assert.equal(search("DC", root)[0].view.a, "DC");
  } finally {
    row.jobsPrior = prior;
  }
});

test("local search, stories, explicit pairs and recovery preserve their context", () => {
  const oh = search("Ohio", root)[0].view;
  const rent = search("rent", oh)[0].view;
  assert.equal(search("rent", root)[0].view.a, "US");
  assert.equal(rent.a, "OH");
  assert.equal(rent.single, true);
  assert.equal(link(compare(rent, "MI")), "#2026-12-r2/OH/MI/Overview/rent");
  for (const term of ["Ohio vs Michigan", "OH vs MI rent"])
    assert.deepEqual(search(term, rent)[0].view, compare(rent, "MI"));
  for (const term of ["Kokomo", "Lynnwood"]) {
    const story = search(term, root)[0].view;
    assert.equal(story.a, "US");
    assert.deepEqual(parse(link(story)), story);
  }
  const unknown = link(rent).replace("-r2", "-r7");
  assert.equal(unavailableEdition(unknown), "2026-12-r7");
  assert.deepEqual(parse(unknown), rent);
});

test("industry leaders use only disclosed annual private counts and the local denominator", () => {
  const csv = readFileSync("data/profiles/2026-12-28/qcew.csv", "utf8");
  const leaders = leadingIndustries(csv);
  for (const code of states) {
    const profile = profileFor(code)!;
    const rows = leaders[profile.area];
    assert.equal(rows.length, 3);
    assert.ok(
      rows.every(
        (r, i) =>
          r.share > 0 &&
          !profile.missingIndustries.includes(r.name) &&
          (!i || rows[i - 1].share >= r.share),
      ),
    );
  }
  assert.equal(leaders["18"][0].share, (100 * 517571) / 2790648);
});

test("postal codes lead directly to the intended state, including RI and IN", () => {
  for (const k of states) assert.deepEqual(matchingStates(k), [k]);
  assert.equal(search("rent in WA", root)[0].view.a, "WA");
  assert.equal(search("IN vs Ohio rent", root)[0].view.b, "OH");
  assert.equal(search("rent in Ohio", root)[0].view.a, "OH");
});

test("earlier profiles keep their edition through navigation and search", () => {
  const wa = parse("#2026-12/WA/profile/Overview/rent");
  const us = placeView("US", wa.edition);
  assert.equal(link(us), "#2026-12/US/profile/Trends/jobs");
  assert.equal(link(search("Indiana", us)[0].view), "#2026-12/IN/profile/Trends/jobs");
  assert.equal(link(search("rent", wa)[0].view), link(wa));
  assert.equal(link(placeView()), "#2026-12-r2/US/profile/Trends/jobs");
});

test("Indiana abbreviations do not change nearby prepositions", () => {
  assert.equal(link(search("rent in IN", root)[0].view), "#2026-12-r2/IN/profile/Overview/rent");
  assert.equal(link(search("rent in WA vs IN", root)[0].view), "#2026-12-r2/WA/IN/Overview/rent");
});
