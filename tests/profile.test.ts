import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import snapshot from "../data/profiles/2026-12-28/observations.json"
import { profileFor } from "../src/profile"

const { places } = snapshot

test("all 50 states and DC match the release geography and staged observations", () => {
  const release = readFileSync("scripts/release.py", "utf8")
  const geography = [...release.matchAll(/^(\d{2}) ([A-Z]{2}) (.+?)(?:""")?$/gm)]
  assert.equal(geography.length, 51)
  const covered = new Set<string>()
  for (const [, area, code, name] of geography) {
    const profile = profileFor(code)
    assert.ok(profile, code)
    assert.equal(profile.area, area, code)
    assert.equal(profile.name, name, code)
    covered.add(area)
    const local = places[area as keyof typeof places]
    const selected = local.observation
    assert.ok(selected && profile.industry, code)
    assert.deepEqual(profile.stateJobs, {
      total: local.privateJobs, count: selected.jobs, share: selected.sharePercent,
    })
    assert.deepEqual(profile.usJobs, {
      total: places.US.privateJobs, count: selected.usJobs, share: selected.usSharePercent,
    })
    assert.equal(profile.gapPoints, selected.gapPoints)
    assert.equal(profile.missingLocal, local.missingLocal.length)
    assert.equal(profile.missingUS, local.missingUS.length)
    assert.deepEqual(profile.poverty, local.poverty)
    assert.deepEqual(profile.usPoverty, places.US.poverty)
  }
  assert.deepEqual(covered, new Set(Object.keys(places).filter(key => key !== "US")))
})

test("Indiana manufacturing uses the published private totals", () => {
  const profile = profileFor("IN")!
  assert.equal(profile.industry, "Manufacturing")
  assert.deepEqual(profile.stateJobs, { count: 517571, share: 18.55, total: 2790648 })
  assert.deepEqual(profile.usJobs, { count: 12579906, share: 9.45, total: 133160274 })
})

test("suppressed sectors limit coverage and never supply a selected value", () => {
  assert.equal(profileFor("AK")!.missingLocal, 9)
  const local = places["18"]
  const suppressed = { ...local, missingLocal: ["31-33"] }
  const profile = profileFor("IN", { ...places, "18": suppressed })!
  assert.equal(profile.stateJobs, null)
  assert.equal(profile.usJobs, null)
  assert.ok(profile.poverty)
  const fallback = {
    ...local, missingUS: ["31-33"],
    observation: { ...local.observation, kind: "largestCovered" },
  }
  const partial = profileFor("IN", { ...places, "18": fallback })!
  assert.ok(partial.largestCovered)
  assert.ok(partial.stateJobs)
  assert.equal(partial.usJobs, null)
  assert.equal(partial.gapPoints, null)
})

test("missing places, totals and estimates stay unavailable independently", () => {
  for (const code of ["US", "18", "ZZ", "", "constructor", "__proto__"]) {
    assert.equal(profileFor(code), null)
  }
  const local = places["18"]
  const missing = profileFor("IN", { US: places.US })!
  assert.equal(missing.stateJobs, null)
  assert.equal(missing.poverty, null)
  assert.ok(missing.usPoverty)
  const noUS = profileFor("IN", { "18": local })!
  assert.ok(noUS.stateJobs)
  assert.equal(noUS.usJobs, null)
  assert.equal(noUS.usPoverty, null)
  assert.equal(noUS.overlap, null)
  const partial = profileFor("IN", {
    ...places, "18": { ...local, observation: null, poverty: null },
  })!
  assert.equal(partial.stateJobs, null)
  assert.equal(partial.poverty, null)
  const noTotal = profileFor("IN", {
    ...places, "18": { ...local, privateJobs: 0 },
  })!
  assert.equal(noTotal.stateJobs, null)
})

test("ACS intervals that touch are inconclusive at displayed precision", () => {
  const overlap = (percent: number) => profileFor("IN", {
    ...places, "18": { ...places["18"], poverty: { percent, margin90: 0.3 } },
  })!.overlap
  assert.equal(overlap(11.8), true)
  assert.equal(overlap(12.2), true)
  assert.equal(overlap(12.3), false)
})
