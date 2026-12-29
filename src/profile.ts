import snapshot from "../data/profiles/2026-12-28/observations.json"
import comparison from "../data/comparison.json"

export const sources = snapshot.sources

// Census state FIPS codes, checked against scripts/release.py.
const fips: Record<string, string> = {
  AL: "01", AK: "02", AZ: "04", AR: "05", CA: "06", CO: "08", CT: "09",
  DE: "10", DC: "11", FL: "12", GA: "13", HI: "15", ID: "16", IL: "17",
  IN: "18", IA: "19", KS: "20", KY: "21", LA: "22", ME: "23", MD: "24",
  MA: "25", MI: "26", MN: "27", MS: "28", MO: "29", MT: "30", NE: "31",
  NV: "32", NH: "33", NJ: "34", NM: "35", NY: "36", NC: "37", ND: "38",
  OH: "39", OK: "40", OR: "41", PA: "42", RI: "44", SC: "45", SD: "46",
  TN: "47", TX: "48", UT: "49", VT: "50", VA: "51", WA: "53", WV: "54",
  WI: "55", WY: "56",
}

export const industries: Record<string, string> = {
  "11": "Agriculture, forestry, fishing and hunting",
  "21": "Mining, quarrying and oil and gas extraction",
  "22": "Utilities",
  "23": "Construction",
  "31-33": "Manufacturing",
  "42": "Wholesale trade",
  "44-45": "Retail trade",
  "48-49": "Transportation and warehousing",
  "51": "Information",
  "52": "Finance and insurance",
  "53": "Real estate and rental and leasing",
  "54": "Professional, scientific and technical services",
  "55": "Management of companies and enterprises",
  "56": "Administrative support, waste management and remediation services",
  "61": "Educational services",
  "62": "Health care and social assistance",
  "71": "Arts, entertainment and recreation",
  "72": "Accommodation and food services",
  "81": "Other services except public administration",
}

type Poverty = { percent: number; margin90: number }
type Place = {
  privateJobs: number
  missingLocal: string[]
  missingUS: string[]
  observation: {
    kind: string
    code: string
    jobs: number
    gapPoints: number | null
    sharePercent: number
    usJobs: number | null
    usSharePercent: number | null
  } | null
  poverty: Poverty | null
}

function estimate(value?: Poverty | null) {
  if (!value || !(value.percent >= 0 && value.percent <= 100) ||
      !Number.isFinite(value.margin90) || value.margin90 < 0) return null
  return value
}

function jobs(total?: number, count?: number | null, share?: number | null) {
  if (!total || !Number.isSafeInteger(total) || count == null ||
      !Number.isSafeInteger(count) || count < 0 || count > total ||
      share == null || !(share >= 0 && share <= 100)) return null
  return { total, count, share }
}

export function profileFor(code: string, places: Record<string, Place> = snapshot.places) {
  if (!Object.hasOwn(fips, code)) return null
  const area = fips[code]
  const local = places[area]
  const us = places.US
  const selected = local?.observation
  const missingLocal = local?.missingLocal ?? []
  const missingUS = local?.missingUS ?? []
  const industry = selected && industries[selected.code]
  const stateJobs = selected && industry && !missingLocal.includes(selected.code)
    ? jobs(local.privateJobs, selected.jobs, selected.sharePercent)
    : null
  const usJobs = selected && stateJobs && !missingUS.includes(selected.code) &&
    !us?.missingLocal.includes(selected.code)
    ? jobs(us?.privateJobs, selected.usJobs, selected.usSharePercent)
    : null

  const poverty = estimate(local?.poverty)
  const usPoverty = estimate(us?.poverty)
  // Compare tenths so touching rounded intervals count as overlapping.
  const overlap = poverty && usPoverty
    ? Math.round(Math.abs(poverty.percent - usPoverty.percent) * 10) <=
      Math.round((poverty.margin90 + usPoverty.margin90) * 10)
    : null

  return {
    name: comparison.places[code as keyof typeof comparison.places].name,
    area,
    industry,
    largestCovered: selected?.kind === "largestCovered",
    gapPoints: stateJobs && usJobs && Number.isFinite(selected?.gapPoints) ? selected?.gapPoints : null,
    stateJobs,
    usJobs,
    missingIndustries: missingLocal.map((id) => industries[id] ?? id),
    missingLocal: missingLocal.length,
    missingUS: missingUS.length,
    poverty,
    usPoverty,
    overlap,
  }
}
