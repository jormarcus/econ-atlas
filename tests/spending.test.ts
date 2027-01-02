import assert from "node:assert/strict";
import { test } from "node:test";
import { historyRows, milestones, share } from "../src/spending";
import { spendingSearch } from "../src/search";
import { states } from "../src/atlas";
import federal from "../data/spending/federal.json";
import census from "../data/spending/states.json";

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

test("actual outlays reconcile to both OMB tables within rounding", () => {
  assert.equal(historyRows.length, 86);
  historyRows.forEach(({ year, total, amounts }, i) => {
    const row = federal.annual[i];
    assert.equal(year, 1940 + i);
    assert.equal(total, row[13]);
    assert.ok(Math.abs(sum(row.slice(2, 13)) - total) <= 6);
    assert.ok(
      amounts.every(
        (a) => Number.isInteger(a) && (a >= 0 || (year === 1944 && a === -126)),
      ),
    );
    assert.equal(sum(amounts), total);
  });
  assert.deepEqual(
    [0, 40, 85].map((i) => historyRows[i].total),
    [9468, 590941, 7011105],
  );
  assert.deepEqual(
    historyRows.filter((r) => r.amounts[6] > r.amounts[0]).map((r) => r.year),
    [2024, 2025],
  );
});
test("Census state general expenditures include transfers and all functions once", () => {
  assert.deepEqual(
    Object.keys(census.states).sort(),
    states.filter((s) => s !== "DC").sort(),
  );
  for (const [code, [total, ...amounts]] of Object.entries(census.states)) {
    const row = census.sourceRows[code as keyof typeof census.sourceRows];
    assert.equal(row[0], total);
    assert.equal(row[1] + row[2], total);
    assert.deepEqual(amounts, [...row.slice(3, 9), sum(row.slice(9))]);
    assert.equal(sum(amounts), total);
  }
});
test("tax dollar searches preserve household spending searches", () => {
  for (const s of ["Where do my taxes go?", "Federal spending", "tax dollars"])
    assert.ok(spendingSearch(s));
  for (const s of ["spending", "school spending", "Indiana taxes"])
    assert.ok(!spendingSearch(s));
});

test("timeline annotations match OMB actuals and small shares stay visible", () => {
  const [defense, medicare, social, interest] = milestones;
  const row = (year: number) => historyRows[year - 1940];
  const peak = row(defense.year);
  assert.equal(share(peak.amounts[defense.category], peak.total), "89.5");
  assert.equal(
    historyRows.find((r) => r.amounts[medicare.category] > 0)?.year,
    medicare.year,
  );
  assert.equal(share(row(1966).amounts[2], row(1966).total), "<0.1");
  assert.equal(share(0, 100), "0.0");
  for (const { year, category } of [social, interest]) {
    assert.equal(
      historyRows.find((r) => r.amounts[category] > r.amounts[0])?.year,
      year,
    );
  }
});
