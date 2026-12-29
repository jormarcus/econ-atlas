import assert from "node:assert/strict";
import { test } from "node:test";
import { compare, edition, link, parse, placeView, projectFor, projectsInEdition, review } from "../src/atlas";
import { search } from "../src/search";

test("new projects reopen from national, state, and comparison views", () => {
  for (const [code, query] of [
    ["AZ", "TSMC Arizona’s first fab"],
    ["GA", "Vogtle"],
    ["OH", "Intel Ohio One"],
  ]) {
    assert.equal(projectFor(code, review)?.events.length, 3);
    for (const view of [placeView(), placeView(code), compare(placeView(code), "US")]) {
      const [result] = search(query, view);
      assert.equal(result.view.story, code);
      assert.deepEqual(parse(link(result.view)), { ...view, story: code });
    }
    assert.equal(search(query, placeView("US", edition)).length, 0);
    assert.equal(parse(link(placeView(code, edition)) + "/" + code).story, "");
  }
});

test("earlier editions keep the two original stories", () => {
  for (const code of ["IN", "WA"]) {
    const view = { ...placeView(code, edition), story: code };
    assert.ok(projectFor(code, edition));
    assert.deepEqual(parse(link(view)), view);
  }
  assert.equal(projectFor("constructor", review), undefined);
});

test("state prefixes still open profiles when an initiative name includes the state", () => {
  for (const [query, code] of [["Ariz", "AZ"], ["Arizona", "AZ"], ["Ohi", "OH"], ["Ohio", "OH"]]) {
    assert.deepEqual(search(query, placeView()).map(({ view }) => view), [placeView(code)]);
  }
});

test("Washington timelines have separate links and share a state profile", () => {
  const washington = placeView("WA");
  assert.deepEqual(projectsInEdition(review).filter(([, project]) => project.state === "WA").map(([id]) => id), ["WA", "east-link"]);
  assert.deepEqual(search("link", washington).map(({ view }) => view.story), ["WA", "east-link"]);
  for (const view of [placeView(), washington, compare(washington, "IN"), compare(placeView("IN"), "WA")]) {
    for (const [query, id] of [["East Link", "east-link"], ["Lynnwood Link", "WA"]]) {
      const [result] = search(query, view);
      const hash = link(result.view);
      assert.ok(hash.endsWith("/" + id));
      assert.deepEqual(parse(hash), { ...view, story: id });
    }
  }
  assert.equal(link({ ...washington, story: "east-link" }), "#2026-12-r2/WA/profile/Trends/jobs/east-link");
  assert.equal(link({ ...washington, story: "WA" }), "#2026-12-r2/WA/profile/Trends/jobs/WA");
  assert.deepEqual(search("East Link", placeView("OH"))[0].view, { ...washington, story: "east-link" });
});

test("East Link is scoped to Washington and the current edition", () => {
  for (const view of [placeView("IN"), compare(placeView("IN"), "OH"), placeView("WA", edition)]) {
    const hash = link(view);
    assert.equal(link({ ...view, story: "east-link" }), hash);
    assert.deepEqual(parse(hash + "/east-link"), view);
  }
  assert.equal(search("East Link", placeView("WA", edition)).length, 0);
  assert.deepEqual(projectsInEdition(edition).map(([id]) => id), ["WA", "IN"]);
});
