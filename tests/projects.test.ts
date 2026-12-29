import assert from "node:assert/strict";
import { test } from "node:test";
import { compare, edition, link, parse, placeView, projectFor, review } from "../src/atlas";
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
