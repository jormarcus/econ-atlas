import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
  current,
  opening,
  alternative,
  link,
  unavailableEdition,
  parse,
  replace,
  states,
  places,
  measures,
  value,
  format,
  headline,
  ranks,
} from "../src/atlas";
import { search, unsupported } from "../src/search";
import regions from "../src/regions.json";
test("the selected opening reproduces Census rent and independently published burden", () => {
  assert.equal(
    headline("WA", "IN", "rent"),
    "Monthly rent is $720 higher in Washington.",
  );
  assert.equal(headline("IN", "WA", "rent"), headline("WA", "IN", "rent"));
  assert.equal(value("WA", "burden"), 30.4);
  assert.equal(value("IN", "burden"), 29.3);
  assert.equal(value("US", "rent"), 1487);
  assert.equal(value("WA", "school"), 18564);
  assert.equal(value("WA", "count"), 19700);
});
test("every state and DC has map geometry, data, and a rank excluding US", () => {
  assert.equal(states.length, 51);
  assert.deepEqual(Object.keys(regions).sort(), [...states].sort());
  for (const id of Object.keys(measures)) {
    const list = ranks(id);
    assert.equal(list.length, 51);
    assert(!list.some((row) => row.k === "US"));
    for (const k of Object.keys(places))
      assert.ok(Number.isFinite(value(k, id)), k + id);
    for (let i = 1; i < list.length; i++) {
      const r = list[i],
        prev = list[i - 1];
      assert(value(prev.k, id) >= value(r.k, id));
      assert.equal(r.rank, r.amount === prev.amount ? prev.rank : i + 1);
    }
  }
});
test("inconclusive, missing and negative values", () => {
  assert.equal(format("rent", NaN), "Unavailable");
  assert.match(headline("WA", "WA", "rent"), /overlap/);
  assert.match(format("jobs", -0.4), /^-0.4%$/);
});
test("links preserve the comparison and reject malformed inputs", () => {
  const v = parse("#OH/MI/Housing/home");
  assert.equal(replace(v, "TX").id, "home");
  assert.equal(replace(v, "OH").a, "MI");
  assert.equal(parse("#WA/IN/Overview/rent/WA").story, "WA");
  for (const bad of [
    "#XX/MI/Housing/home",
    "#OH/OH/Overview/rent",
    "#OH/MI/toString/jobs",
  ])
    assert.deepEqual(parse(bad), opening(current));
});
test("local search disambiguates topics, projects, profiles and pairs", () => {
  const find = (q: string) => search(q, initial).map((r) => r.view);
  assert.deepEqual(find("Ohio vs Michigan rent"), [
    { ...initial, a: "OH", b: "MI" },
  ]);
  assert.equal(find("Indiana")[0].single, true);
  assert.equal(find("West Virginia")[0].a, "WV");
  assert.equal(find("Kokomo")[0].story, "IN");
  assert.deepEqual(
    find("spending").map((v) => v.id),
    ["total", "school"],
  );
  assert.equal(find("childcare").length, 0);
});

test("touching intervals and tiny gaps never imply false precision", () => {
  assert.match(headline("CT", "MS", "burden"), /overlap/);
  assert.match(headline("US", "NE", "jobs"), /less than 0.1 percentage points/);
  assert.equal(format("jobs", 0), "0.0%");
});
test("missing estimates keep the comparison and offer a supported row", () => {
  const before = { ...places.WA };
  try {
    places.WA.rent = null;
    assert.match(headline("WA", "IN", "rent"), /unavailable for Washington/);
    assert.equal(ranks("rent").length, 50);
    assert.ok(alternative(initial));
    places.WA.totalPrior = 0;
    assert.ok(Number.isNaN(value("WA", "totalChange")));
    places.WA.totalPrior = before.totalPrior;
    places.WA.total = null;
    assert.ok(Number.isNaN(value("WA", "totalChange")));
  } finally {
    places.WA = before;
  }
});
test("edition fallback preserves the request and detail links round trip", () => {
  const old = "#2026-11/OH/MI/Housing/home?low&sources";
  assert.equal(unavailableEdition(old), "2026-11");
  assert.equal(link(parse(old)), old.replace("2026-11", "2026-12-r2"));
  for (const story of ["WA", "IN"]) {
    const v = { ...initial, story, sources: true, ranking: "high" as const };
    assert.deepEqual(parse(link(v)), v);
  }
});
test("search preserves context and distinguishes measure picks from place changes", () => {
  const v = parse("#WA/OH/Housing/home");
  const first = (q: string) => search(q, v)[0];
  assert.deepEqual(first("Lynnwood Link").view, { ...v, story: "WA" });
  assert.equal(first("Kokomo").view.a, "IN");
  assert.equal(first("Rent as a share of income").view.id, "burden");
  assert.equal(first("California vs Texas cost of living").view.id, "prices");
  assert.equal(first("Ohio vs Michigan").measure, undefined);
  assert.equal(first("Indiana").view.id, "jobs");
  assert.equal(first("Ohio vs US rent").measure, true);
  assert.equal(first("Ohio vs US rent").view.b, "US");
  assert.equal(
    first("Which states spend the most on education?").view.ranking,
    "high",
  );
  assert.equal(search("Where is housing most affordable?", v).length, 3);
  assert.equal(unsupported("child care in Indiana"), "Childcare");
  assert.equal(unsupported("wages"), "Wages");
  assert.equal(unsupported("insurance"), "Insurance");
  assert.equal(unsupported("my personal question"), undefined);
});
