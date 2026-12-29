import assert from "node:assert/strict";
import { test } from "node:test";
import snapshot from "../data/2026-12-r2/snapshot.json";
import {
  alternative, catalog, current, format, headline, initial, laborSources, link,
  opening, overlap, parse, ranks, replace, review, unavailableEdition, value,
} from "../src/atlas";
import { historyKey, recentPicks, search } from "../src/search";

const candidate = "#2026-12-r2/WA/IN/Overview/rent";
const original = "#2026-12/WA/IN/Overview/rent";

test("dated links restore the selected measure, project, ranks and sources", () => {
  for (const hash of ["", "#WA/IN/Overview/rent", candidate]) {
    assert.deepEqual(parse(hash), opening(current));
    assert.equal(link(parse(hash)), candidate);
  }
  assert.deepEqual(parse(original), initial);
  assert.equal(link(parse(original)), original);
  const view = parse(candidate);
  assert.equal(view.edition, review);
  assert.equal(link(opening(view.edition)), candidate);
  const detail = "#2026-12-r2/IN/WA/Trends/unemployment/IN?low&sources";
  const swapped = replace(parse(detail), "IN");
  assert.equal(link(swapped), "#2026-12-r2/WA/IN/Trends/unemployment?low&sources");
  for (const hash of [detail, original, candidate, link(swapped), detail]) {
    assert.equal(unavailableEdition(hash), "");
    assert.equal(link(parse(hash)), hash);
  }
  assert.equal(link(parse("#2026-12-r2/bad")), candidate);
  assert.deepEqual(parse("#2026-12/WA/IN/Trends/unemployment"), initial);
  const unknown = "#2026-12-r3/IN/US/Housing/home?high&sources";
  assert.equal(unavailableEdition(unknown), "2026-12-r3");
  assert.equal(link(parse(unknown)), unknown.replace("-r3", "-r2"));
  const trend = parse("#2026-11/WA/IN/Trends/unemployment");
  assert.ok(catalog(trend.edition).measures[trend.id]);
});

test("r2 uses 2025 ACS estimates and flags overlapping rent shares", () => {
  assert.equal(headline("WA", "IN", "rent", review), "Monthly rent is $686 higher in Washington.");
  assert.equal(headline("IN", "WA", "rent", review), headline("WA", "IN", "rent", review));
  assert.equal(headline("WA", "IN", "rent"), "Monthly rent is $720 higher in Washington.");
  assert.equal(overlap("WA", "IN", "burden", review), true);
  assert.equal(overlap("WA", "IN", "rent", review), false);
  assert.equal(value("US", "rent", review), 1557);
  const { measures } = catalog(review);
  assert.match(measures.burden.url, /2025.*B25071/);
  assert.equal(measures.school.year, "FY 2024");
  assert.equal(measures.jobs.year, "Nov 2025–26");
  assert.equal(catalog().measures.jobs.year, "Oct 2025–26");
  assert.match(measures.jobs.note, /preliminary/);
  assert.match(measures.unemployment.note, /preliminary for states and DC/);
  assert.match(laborSources("jobs", review)!.national, /CES/);
  assert.match(laborSources("unemployment", review)!.national, /Current Population Survey/);
});

test("all 52 places use staged endpoints and only states and DC rank", () => {
  for (const [k, p] of Object.entries(snapshot.places)) {
    const delta = p.jobsCurrent - p.jobsPrior;
    assert.equal(value(k, "count", review), Math.round(delta * 1000));
    assert.ok(Math.abs(value(k, "jobs", review) - 100 * delta / p.jobsPrior) < 1e-9);
    assert.equal(value(k, "unemployment", review),
      Number((p.unemploymentCurrent - p.unemploymentPrior).toFixed(1)));
  }
  for (const id of Object.keys(catalog(review).measures)) {
    const list = ranks(id, review);
    assert.equal(list.length, 51);
    assert.ok(!list.some(row => row.k === "US"));
  }
  const rates = ranks("unemployment", review);
  const zero = rates.filter(row => row.amount === "0.0 pp");
  assert.equal(zero.length, 4);
  assert.equal(new Set(zero.map(row => row.rank)).size, 1);
  assert.equal(format("unemployment", value("US", "unemployment", review), false, review), "-0.5 pp");
  assert.match(headline("IN", "US", "unemployment", review), /0.5 percentage points apart/);
});

test("missing endpoints stay local and offer a supported alternative", () => {
  const wa = catalog(review).places.WA;
  const prior = wa.unemploymentPrior;
  try {
    wa.unemploymentPrior = null;
    const view = parse("#2026-12-r2/WA/IN/Trends/unemployment");
    assert.match(headline("WA", "IN", view.id, review), /unavailable for Washington/);
    assert.equal(ranks(view.id, review).length, 50);
    assert.equal(alternative(view), "jobs");
    assert.equal(value("WA", "count"), 19700);
  } finally {
    wa.unemploymentPrior = prior;
  }
});

test("search and recent measures respect the edition and retain the question", () => {
  const view = parse("#2026-12-r2/WA/IN/Trends/unemployment");
  assert.equal(search("unemployment", initial).length, 0);
  assert.equal(search("Ohio vs US unemployment", view)[0].view.id, "unemployment");
  assert.equal(search("Ohio vs Michigan", view)[0].view.id, "unemployment");
  for (const term of ["Indiana", "Ohio vs US unemployment", "Kokomo", "spending", "affordability", "rent"]) {
    const matches = search(term, view);
    assert.ok(matches.length);
    for (const result of matches) assert.equal(result.view.edition, review);
  }
  assert.equal(historyKey(), "atlas.picks.v1");
  assert.notEqual(historyKey(review), historyKey());
  const raw = JSON.stringify([{ id: "unemployment", time: 1 }, { id: "rent", time: 2 }]);
  assert.deepEqual(recentPicks(raw, review, 3).map(p => p.id), ["unemployment", "rent"]);
  assert.deepEqual(recentPicks(raw, undefined, 3).map(p => p.id), ["rent"]);
  assert.deepEqual(recentPicks(raw, review, 31 * 86400000), []);
});

test("only r2 profiles restore the industry explanation", () => {
  const url = "#2026-12-r2/IN/US/Overview/income?high&sources&industry";
  const profile = parse(url);
  assert.equal(profile.industry, true);
  assert.equal(link(profile), url);
  assert.equal(replace(profile, "OH", true).industry, undefined);
  assert.equal(replace(profile, "IN").industry, true);
  assert.equal(parse(url.replace("US", "OH")).industry, undefined);
  assert.equal(parse(url.replace("-r2", "")).industry, undefined);
});
