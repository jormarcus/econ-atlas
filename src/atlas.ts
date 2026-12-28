import snapshot from "../data/comparison.json";
import labor from "../data/labor.json";
import stories from "../data/projects.json";
export const places: Record<
  string,
  { name: string; [key: string]: number | string | null }
> = snapshot.places;
export const projects: Record<string, typeof stories.WA> = stories;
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
type Unit = "money" | "percent" | "index" | "growth" | "count";
type Measure = {
  label: string;
  unit: Unit;
  year: string;
  note: string;
  url: string;
  source: string;
};
export const measures: Record<string, Measure> = {};
function census(
  id: string,
  label: string,
  table: string,
  note: string,
  unit: Unit = "money",
) {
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
export function value(k: string, id: string): number {
  const p = places[k];
  if (!p) return NaN;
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
    const current = value(k, key),
      prior = value(k, key + "Prior");
    return prior > 0 ? 100 * (current / prior - 1) : NaN;
  }
  return p[id] == null ? NaN : Number(p[id]);
}
export function format(id: string, x: number, gap = false) {
  if (!Number.isFinite(x)) return "Unavailable";
  const unit = measures[id].unit,
    sign = !gap && x > 0 ? "+" : "";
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
export function headline(a: string, b: string, id: string) {
  const x = value(a, id),
    y = value(b, id),
    label = measures[id].label;
  const missing = [a, b].filter((k) => !Number.isFinite(value(k, id)));
  if (missing.length)
    return (
      label +
      " unavailable for " +
      missing.map((k) => places[k].name).join(" and ") +
      "."
    );
  const gap = Math.abs(x - y),
    error = value(a, id + "Error") + value(b, id + "Error");
  // Decimal ACS endpoints can touch despite binary rounding.
  if (gap <= error + 1e-9)
    return (
      "The " +
      label.toLowerCase() +
      " estimates overlap within their margins of error."
    );
  if (format(id, x) === format(id, y))
    return label + " matches at the precision shown.";
  if (id === "rent" && Number.isFinite(error))
    return (
      "Monthly rent is " +
      format(id, gap) +
      " higher in " +
      places[x > y ? a : b].name +
      "."
    );
  if (measures[id].source === "ACS")
    return label + " · " + format(id, x) + " vs " + format(id, y);
  return label + " · " + format(id, gap, true) + " apart";
}
export function ranks(id: string) {
  const sorted = states
    .filter((k) => Number.isFinite(value(k, id)))
    .sort((a, b) => value(b, id) - value(a, id));
  let rank = 0;
  return sorted.map((k, i) => {
    const amount = format(id, value(k, id));
    if (!i || amount !== format(id, value(sorted[i - 1], id))) rank = i + 1;
    return { k, rank, amount };
  });
}
export type View = {
  a: string;
  b: string;
  tab: string;
  id: string;
  story: string;
  ranking?: "high" | "low";
  sources?: boolean;
};
export const initial: View = {
  a: "WA",
  b: "IN",
  tab: "Overview",
  id: "rent",
  story: "",
};
export const edition = "2026-12";
export function unavailableEdition(hash: string) {
  const requested = /^#(\d{4}-\d{2})\//.exec(hash)?.[1];
  return requested && requested !== edition ? requested : "";
}
export function link(v: View) {
  const path = [edition, v.a, v.b, v.tab, v.id];
  if (v.story) path.push(v.story);
  const detail = [v.ranking, v.sources && "sources"].filter(Boolean);
  return "#" + path.join("/") + (detail.length ? "?" + detail.join("&") : "");
}
export function parse(hash: string): View {
  const [path, detail = ""] = hash.split("?");
  const [a, b, tab, id, story = ""] = path
    .replace(/^#(\d{4}-\d{2}\/)?/, "")
    .split("/");
  if (
    ![a, b].every((k) => states.includes(k) || k === "US") ||
    a === b ||
    !Object.hasOwn(tabs, tab) ||
    !tabs[tab].includes(id)
  )
    return initial;
  const options = detail.split("&");
  const ranking = options.find(
    (option) => option === "high" || option === "low",
  );
  return {
    a,
    b,
    tab,
    id,
    ...(options.includes("sources") && { sources: true }),
    ...(ranking && { ranking }),
    story:
      [a, b].includes(story) && Object.hasOwn(projects, story) ? story : "",
  };
}
export function replace(v: View, k: string, left = false) {
  const [a, b] = left ? [k, v.b] : [v.a, k];
  return { ...v, ...(a === b ? { a: v.b, b: v.a } : { a, b }), story: "" };
}

export function alternative({ a, b, tab, id }: View) {
  const available = (row: string) =>
    [a, b].every((k) => Number.isFinite(value(k, row)));
  if (available(id)) return;
  return tabs[tab].find(available);
}
