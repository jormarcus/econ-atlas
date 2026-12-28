import { test } from "node:test";
import assert from "node:assert/strict";
import {
  initial,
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
import { search } from "../src/search";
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
    assert.deepEqual(parse(bad), initial);
});
test("local search disambiguates topics, projects, profiles and pairs", () => {
  const find = (q: string) => search(q, initial).map((r) => r.view);
  assert.deepEqual(find("Ohio vs Michigan rent"), [
    { ...initial, a: "OH", b: "MI" },
  ]);
  assert.equal(find("Indiana")[0].b, "US");
  assert.equal(find("West Virginia")[0].a, "WV");
  assert.equal(find("Kokomo")[0].story, "IN");
  assert.deepEqual(
    find("spending").map((v) => v.id),
    ["total", "school"],
  );
  assert.equal(find("childcare").length, 0);
});
