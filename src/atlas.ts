import snapshot from "../data/comparison.json";
import candidate from "../data/2026-12-r2/snapshot.json";
import labor from "../data/labor.json";
import stories from "../data/projects.json";
import { defaultGDPSector, gdpSectors, gdpYears, isHistoricalGDPYear, type GDPSector } from "./state-gdp";
export const edition = "2026-12";
export const review = "2026-12-r2";
export type Edition = typeof edition | typeof review;
// What the root and undated links open. A view without an edition, and every
// `date` default below, still means the original one so its links keep working.
export const current: Edition = review;

export const places: Record<
  string,
  { name: string; [key: string]: number | string | null }
> = snapshot.places;
export type Project = {
  state: string;
  name: string;
  city: string;
  image?: string;
  status?: string;
  currentOnly?: boolean;
  q: string;
  body: string;
  events: string[][];
  note: string;
  reviewed: string;
};
const projects: Record<string, Project> = stories;

export function projectFor(id: string, date: View["edition"]) {
  if (!Object.hasOwn(projects, id)) return undefined;
  const project = projects[id];
  return !project.currentOnly || date === review ? project : undefined;
}

export function projectsInEdition(date: View["edition"]) {
  return Object.entries(projects).filter(([id]) => projectFor(id, date));
}
export const states = Object.keys(places)
  .filter((k) => k !== "US")
  .sort((a, b) => places[a].name.localeCompare(places[b].name));
export const tabs: Record<string, string[]> = {
  Overview: [
    "income",
    "prices",
    "rent",
    "burden",
    "home",
    "tax",
    "school",
    "total",
  ],
  Housing: ["burden", "rent", "income", "home", "tax", "owners", "prices"],
  Spending: [],
  Education: ["school", "instruction", "support", "degree"],
  Trends: ["jobs", "count"],
};
type Unit = "money" | "percent" | "index" | "growth" | "count" | "points";
type Measure = {
  label: string;
  unit: Unit;
  year: string;
  note: string;
  url: string;
  source: string;
};
const acsTables: Record<string, string> = {};
export const measures: Record<string, Measure> = {};
function census(
  id: string,
  label: string,
  table: string,
  note: string,
  unit: Unit = "money",
) {
  acsTables[id] = "B" + table;
  measures[id] = {
    label,
    note,
    unit,
    year: "2024",
    source: "ACS",
    url: "https://censusreporter.org/tables/B" + table + "/",
  };
}
census(
  "income",
  "Household income",
  "19013",
  "Median annual household income.",
);
census(
  "rent",
  "Monthly rent",
  "25064",
  "Median gross rent, including tenant-paid utilities.",
);
census(
  "burden",
  "Rent share of income",
  "25071",
  "Median share of income spent on gross rent by cash renters.",
  "percent",
);
census("home", "Home value", "25077", "Median value of owner-occupied homes.");
census(
  "tax",
  "Property tax / year",
  "25103",
  "Median annual real estate taxes paid on owner-occupied homes.",
);
census(
  "owners",
  "Homeownership",
  "25003",
  "Share of occupied homes owned by their residents.",
  "percent",
);
census(
  "degree",
  "Bachelor’s or higher",
  "15003",
  "Share of adults age 25 and over with a bachelor’s or higher degree.",
  "percent",
);
measures.prices = {
  label: "Price index (US = 100)",
  unit: "index",
  year: "2025",
  note: "Regional price levels relative to the national average.",
  source: "BEA",
  url: "https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area",
};
for (const [id, label] of Object.entries({
  school: "Spending per pupil",
  instruction: "Instruction per pupil",
  support: "Support per pupil",
})) {
  measures[id] = {
    label,
    unit: "money",
    year: "FY 2024",
    note: "Public K–12 operating spending per pupil. Instruction and support are components. Spending alone cannot measure quality.",
    source: "Census",
    url: "https://www.census.gov/data/tables/2024/econ/school-finances/secondary-education-finance.html",
  };
}
for (const [id, label] of Object.entries({
  jobs: "Payroll job growth",
  count: "Jobs gained or lost",
})) {
  measures[id] = {
    label,
    unit: id === "jobs" ? "growth" : "count",
    year: "Oct 2025–26",
    note: "Seasonally adjusted nonfarm payrolls. October 2026 is preliminary.",
    source: "BLS",
    url: "https://www.bls.gov/sae/",
  };
}
for (const [id, label] of Object.entries({
  total: "Spending per person",
  food: "Food at home",
  housing: "Housing & utilities",
  health: "Health care",
  transit: "Transport services",
  fuel: "Gas & other fuels",
  clothing: "Clothes & shoes",
  recreation: "Recreation services",
})) {
  tabs.Spending.push(id);
  tabs.Trends.push(id + "Change");
  measures[id] = {
    label,
    unit: "money",
    year: "2025",
    note: "Annual consumption per person, including amounts paid on their behalf.",
    source: "BEA",
    url: "https://www.bea.gov/data/consumer-spending/state",
  };
  measures[id + "Change"] = {
    ...measures[id],
    unit: "growth",
    year: "2024–25",
    note: "Change in spending per person in current dollars, including inflation.",
  };
}

const reviewMeasures: Record<string, Measure> = { ...measures };
for (const [id, m] of Object.entries(measures)) {
  if (m.source !== "ACS") continue;
  const table = acsTables[id];
  reviewMeasures[id] = {
    ...m,
    year: "2025",
    url: "https://api.census.gov/data/2025/acs/acs1/groups/" + table + ".html",
    note: id === "income" ? "Median annual household income in 2025 dollars." : m.note,
  };
}
for (const id of ["jobs", "count"]) {
  reviewMeasures[id] = {
    ...measures[id],
    year: "Nov 2025–26",
    note: "Seasonally adjusted nonfarm payrolls. November 2026 is preliminary.",
    url: "https://www.bls.gov/news.release/laus.t03.htm",
  };
}
reviewMeasures.unemployment = {
  label: "Unemployment rate change",
  unit: "points",
  year: "Nov 2025–26",
  source: "BLS",
  note: "Change in the seasonally adjusted unemployment rate in percentage points. November 2026 rates are preliminary for states and DC. The US rate has no preliminary flag.",
  url: "https://www.bls.gov/news.release/laus.t01.htm",
};
reviewMeasures.unemploymentCurrent = {
  ...reviewMeasures.unemployment,
  label: "Unemployment rate",
  unit: "percent",
  year: "November 2026",
  note: "Seasonally adjusted share of the civilian labor force that is unemployed. November 2026 rates are preliminary for states and DC.",
};

const original = { places, tabs, measures };
const revised: typeof original = {
  places: candidate.places as typeof places,
  tabs: {
    ...tabs,
    Trends: ["jobs", "count", "unemploymentCurrent", "unemployment", ...tabs.Trends.slice(2)],
  },
  measures: reviewMeasures,
};
export function catalog(date: Edition = edition) {
  return date === review ? revised : original;
}

export function laborSources(id: string, date: Edition = edition) {
  if (date !== review) return;
  if (id === "unemployment" || id === "unemploymentCurrent")
    return {
      local: "LAUS · Table 1",
      national: "US · Current Population Survey · Table A-1",
      url: "https://www.bls.gov/news.release/empsit.t01.htm",
    };
  if (id === "jobs" || id === "count")
    return {
      local: "CES State and Area · Table 3",
      national: "US · National CES · Table B-1",
      url: "https://www.bls.gov/news.release/empsit.t17.htm",
    };
}

export function value(k: string, id: string, date: Edition = edition): number {
  const p = catalog(date).places[k];
  if (!p) return NaN;
  if (
    date === review &&
    (id === "jobs" || id === "count" || id === "unemployment")
  ) {
    const key = id === "unemployment" ? id : "jobs";
    const prior = p[key + "Prior"];
    const current = p[key + "Current"];
    if (typeof prior !== "number" || typeof current !== "number") return NaN;
    // Both series report one decimal place. Subtract in tenths to preserve ties.
    const delta = Math.round(current * 10) - Math.round(prior * 10);
    if (id === "unemployment") return delta / 10;
    if (id === "count") return delta * 100;
    return prior > 0 ? 10 * delta / prior : NaN;
  }
  if (id === "jobs" || id === "count") {
    const jobs = labor.places[k as keyof typeof labor.places]?.jobs;
    const at = (month: string) => jobs?.find(([date]) => date === month)?.[1];
    const prev = at("2025-10"),
      current = at("2026-10");
    if (typeof prev !== "number" || typeof current !== "number") return NaN;
    const delta = current - prev;
    if (id === "count") return Math.round(delta * 1000);
    return prev > 0 ? (100 * delta) / prev : NaN;
  }
  if (id.endsWith("Change")) {
    const key = id.slice(0, -6);
    const current = value(k, key, date),
      prior = value(k, key + "Prior", date);
    return prior > 0 ? 100 * (current / prior - 1) : NaN;
  }
  return p[id] == null ? NaN : Number(p[id]);
}
export function format(id: string, x: number, gap = false, date: Edition = edition) {
  if (!Number.isFinite(x)) return "Unavailable";
  const unit = catalog(date).measures[id].unit,
    sign = !gap && x > 0 ? "+" : "";
  if (unit === "points")
    return sign + x.toFixed(1) + (gap ? " percentage points" : " pp");
  if (unit === "money") return "$" + Math.round(x).toLocaleString("en-US");
  if (gap && x > 0 && x < 0.05 && (unit === "growth" || unit === "index"))
    return unit === "growth"
      ? "less than 0.1 percentage points"
      : "less than 0.1 index points";
  if (unit === "index") return x.toFixed(1);
  if (unit === "count") return sign + Math.round(x).toLocaleString("en-US");
  return (
    (unit === "growth" ? sign : "") +
    x.toFixed(1) +
    (gap ? " percentage points" : "%")
  );
}
export function overlap(a: string, b: string, id: string, date: Edition = edition) {
  const error = value(a, id + "Error", date) + value(b, id + "Error", date);
  // Decimal ACS endpoints can touch despite binary rounding.
  return Math.abs(value(a, id, date) - value(b, id, date)) <= error + 1e-9;
}

export function headline(a: string, b: string, id: string, date: Edition = edition) {
  const { places, measures } = catalog(date);
  const x = value(a, id, date),
    y = value(b, id, date),
    label = measures[id].label;
  const missing = [a, b].filter((k) => !Number.isFinite(value(k, id, date)));
  if (missing.length)
    return (
      label +
      " unavailable for " +
      missing.map((k) => places[k].name).join(" and ") +
      "."
    );
  const gap = Math.abs(x - y);
  if (overlap(a, b, id, date))
    return (
      "The " +
      label.toLowerCase() +
      " estimates overlap within their margins of error."
    );
  if (format(id, x, false, date) === format(id, y, false, date))
    return label + " matches at the precision shown.";
  if (
    id === "rent" &&
    [a, b].every((k) => Number.isFinite(value(k, "rentError", date)))
  )
    return (
      "Monthly rent is " +
      format(id, gap, false, date) +
      " higher in " +
      places[x > y ? a : b].name +
      "."
    );
  if (measures[id].source === "ACS")
    return (
      label + " · " + format(id, x, false, date) + " vs " + format(id, y, false, date)
    );
  return label + " · " + format(id, gap, true, date) + " apart";
}
export function ranks(id: string, date: Edition = edition) {
  const sorted = states
    .filter((k) => Number.isFinite(value(k, id, date)))
    .sort((a, b) => value(b, id, date) - value(a, id, date));
  let rank = 0;
  return sorted.map((k, i) => {
    const amount = format(id, value(k, id, date), false, date);
    if (!i || amount !== format(id, value(sorted[i - 1], id, date), false, date))
      rank = i + 1;
    return { k, rank, amount };
  });
}
export const indicators = ["gdp", "cpi", "earnings"] as const;
export type Indicator = typeof indicators[number];
export const indicatorLabels = {
  gdp: "Real GDP",
  cpi: "Consumer prices",
  earnings: "Hourly pay before inflation",
};

export const mapLayers = ["gdp", "industry", "burden", "rent", "unemployment"] as const;

export type View = {
  indicator?: Indicator;
  map?: (typeof mapLayers)[number];
  sector?: GDPSector;
  gdpYear?: number;
  output?: true;
  sectors?: true;
  single?: true;
  edition?: Edition;
  a: string;
  b: string;
  tab: string;
  id: string;
  story: string;
  ranking?: "high" | "low";
  sources?: boolean;
  industry?: boolean;
};
export const initial: View = {
  a: "WA",
  b: "IN",
  tab: "Overview",
  id: "rent",
  story: "",
};
export function opening(date: Edition = edition): View {
  return date === review ? { ...initial, edition: review } : initial;
}

export function placeView(a = "US", ...dates: [] | [View["edition"]]): View {
  // Only a fresh visit defaults to current. An explicit undefined is the original edition.
  const date = dates.length ? dates[0] : current;
  return { ...opening(date), single: true, a, b: "", tab: "Trends", id: "jobs" };
}

export function compare(view: View, peer: string): View {
  return { ...opening(view.edition), a: view.a, b: peer, tab: view.tab, id: view.id };
}

export function supportsMapLayers(view: Pick<View, "a" | "single" | "edition">) {
  return view.single === true && view.a === "US" && view.edition === review;
}

const datedPath = /^#(\d{4}-\d{2}(?:-[a-z0-9-]+)?)(?:\/|$)/i;
export function unavailableEdition(hash: string) {
  const requested = datedPath.exec(hash.split("?")[0])?.[1];
  return requested && requested !== edition && requested !== review ? requested : "";
}
export function withRanking(view: View, ranking: View["ranking"]): View {
  const next = { ...view, ranking };
  delete next.indicator;
  delete next.output;
  delete next.sectors;
  if (next.map !== "industry") delete next.sector;
  if (next.map !== "gdp") delete next.gdpYear;
  return next;
}

function storyInView({ a, b, single, edition, story }: Pick<View, "a" | "b" | "single" | "edition" | "story">) {
  const project = projectFor(story, edition);
  return project && ((single && a === "US") || project.state === a || project.state === b)
    ? story
    : "";
}

export function link(v: View) {
  const path = [v.edition ?? edition, v.a, v.single ? "profile" : v.b, v.tab, v.id];
  const story = storyInView(v);
  if (story) path.push(story);
  const profile = v.edition === review && (v.single || v.a === "US" || v.b === "US");
  const national = supportsMapLayers(v);
  const gdpMap = national && v.map === "gdp";
  const industryMap = national && v.map === "industry";
  const output = v.single && v.a !== "US" && v.edition === review && !v.ranking && v.output;
  const sector = industryMap ? v.sector ?? defaultGDPSector : output ? v.sector : undefined;
  const detail = [
    national && !v.ranking && v.indicator && "indicator=" + v.indicator,
    national && v.map && "map=" + v.map,
    output && "output",
    output && v.sectors && "sectors",
    sector && "sector=" + sector,
    (gdpMap || (output && !sector)) && isHistoricalGDPYear(v.gdpYear) && "year=" + v.gdpYear,
    v.ranking,
    v.sources && "sources",
    profile && v.industry && "industry",
  ].filter(Boolean);
  return "#" + path.join("/") + (detail.length ? "?" + detail.join("&") : "");
}
export function parse(hash: string): View {
  if (!hash || hash === "#") return placeView();
  const [path, detail = ""] = hash.split("?");
  const date = datedPath.exec(path)?.[1] === edition ? edition : current;
  const { tabs } = catalog(date);
  const [a, b, tab, id, story = ""] = path
    .replace(datedPath, "")
    .replace(/^#/, "")
    .split("/");
  const single = b === "profile";
  if (
    ![a, ...(single ? [] : [b])].every((k) => states.includes(k) || k === "US") ||
    a === b ||
    !Object.hasOwn(tabs, tab) ||
    !tabs[tab].includes(id)
  )
    return opening(date);
  const options = detail.split("&");
  const national = supportsMapLayers({ a, single: single || undefined, edition: date });
  const indicator = national
    ? indicators.find((key) => options.includes("indicator=" + key))
    : undefined;
  const ranking = options.find(
    (option) => option === "high" || option === "low",
  );
  const map = national ? mapLayers.find((key) => options.includes("map=" + key)) : undefined;
  const output = single && a !== "US" && date === review && !ranking && options.includes("output");
  const sector = map === "industry" || output
    ? gdpSectors.find(([key]) => options.includes("sector=" + key))?.[0] ?? (map === "industry" ? defaultGDPSector : undefined)
    : undefined;
  const gdpYear = (map === "gdp" || (output && !sector))
    ? gdpYears.find((year) => isHistoricalGDPYear(year) && options.includes("year=" + year))
    : undefined;
  return {
    ...opening(date),
    a,
    ...(single ? { single: true as const, b: "" } : { b }),
    tab,
    id,
    ...(date === review && (single || a === "US" || b === "US") && options.includes("industry")
      ? { industry: true } : {}),
    ...(indicator && !ranking && { indicator }),
    ...(map && { map }),
    ...(sector && { sector }),
    ...(output && { output: true }),
    ...(output && options.includes("sectors") && { sectors: true }),
    ...(gdpYear !== undefined && { gdpYear }),
    ...(options.includes("sources") && { sources: true }),
    ...(ranking && { ranking }),
    story: storyInView({ a, b, single: single || undefined, edition: date, story }),
  };
}
export function replace(v: View, k: string, left = false) {
  const [a, b] = left ? [k, v.b] : [v.a, k];
  if (a === b) return { ...v, a: v.b, b: v.a, story: "" };
  const next = { ...v, a, b, story: "" };
  if (a !== v.a || b !== v.b) delete next.industry;
  return next;
}

export function alternative({ a, b, tab, id, edition: date }: View) {
  const available = (row: string) =>
    [a, b].every((k) => Number.isFinite(value(k, row, date)));
  if (available(id)) return;
  return catalog(date).tabs[tab].find(available);
}
