import {
  withRanking,
  indicatorLabels,
  indicators,
  type Indicator,
  states,
  projectsInEdition,
  catalog,
  opening,
  placeView,
  review,
  type Edition,
  type View,
} from "./atlas";
const aliases: Record<string, string> = {
  rent: "rent apartment",
  burden: "rent share rent burden rent as a share of income",
  home: "house prices home prices",
  income: "income",
  tax: "taxes property taxes",
  school: "schools school spending education",
  prices: "cost of living prices",
  food: "groceries grocery",
  health: "healthcare",
  jobs: "jobs hiring job growth payroll growth",
  unemployment: "jobless rate unemployment change",
  total: "consumer spending",
};
export const missingTopics = ["Childcare", "Insurance", "Wages"] as const;
export function unsupported(text: string) {
  if (/\bchild\s?care\b/i.test(text)) return "Childcare";
  if (/\binsurance\b/i.test(text)) return "Insurance";
  if (/\bwages?\b/i.test(text)) return "Wages";
}
const nationalTerms: Record<Indicator, RegExp> = {
  gdp: /^(?:(?:real|nominal) )?(?:gdp|gross domestic product|economic output|output)(?: growth| size)?$|^economic growth$/,
  cpi: /^(?:inflation|consumer inflation|consumer prices?|consumer price index|cpi(?: u)?)(?: rate| growth| inflation)?$/,
  earnings: /^(?:(?:average|private|nonfarm|nominal|hourly) )*(?:earnings|pay|wages?)(?: growth| before inflation)?$/,
};

function nationalTopic(text: string) {
  return indicators.find((key) => nationalTerms[key].test(text));
}

export type Result = { title: string; view: View; measure?: boolean };
export function search(text: string, v: View): Result[] {
  const { places, tabs, measures } = catalog(v.edition);
  const start = opening(v.edition);
  const original = text
    .trim()
    .replace(/[^a-z0-9 ]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
  let query = original.toLowerCase();
  const results: Result[] = [];
  if (!query) return results;
  if (query === "which states spend the most on education")
    return [
      {
        title: "Rank public school spending per pupil",
        measure: true,
        view: {
          ...withRanking(v, "high"),
          tab: "Education",
          id: "school",
          story: "",
        },
      },
    ];
  if (query === "where is housing most affordable" || query === "affordability")
    return ["burden", "rent", "home"].map((id) => ({
      title: "Lowest " + measures[id].label.toLowerCase(),
      measure: true,
      view: { ...withRanking(v, "low"), tab: "Housing", id, story: "" },
    }));
  if (query.length >= 3 && !Object.values(places).some((place) => place.name.toLowerCase().startsWith(query))) {
    for (const [id, project] of projectsInEdition(v.edition)) {
      if (project.name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().includes(query)) {
        results.push({
          title: project.name,
          view: {
            ...([v.a, v.b].includes(project.state) || (v.single && v.a === "US")
              ? v
              : placeView(project.state, v.edition)),
            story: id,
          },
        });
      }
    }
  }
  if (results.length) return results;
  const found: { k: string; i: number }[] = [];
  const codes = [...states, "US"].sort(
    (a, b) => places[b].name.length - places[a].name.length,
  );
  query = original
    .replace(/\bwashington (?:d c|dc)\b/gi, "district of columbia")
    .replace(/\bu s\b|\bus\b/gi, "united states")
    .replace(/\bd c\b|\bdc\b/gi, "district of columbia");
  // Treat “in” as a preposition unless explicitly entered as IN or as a peer.
  const pair = /\b(vs|versus)\b/i.test(query);
  query = query.replace(/\b[a-z]{2}\b/gi, (token, offset: number) => {
    const code = token.toUpperCase();
    if (!codes.includes(code)) return token;
    const peer =
      pair &&
      (code !== "IN" ||
        offset === 0 ||
        /(?:vs|versus) $/i.test(query.slice(0, offset)));
    return peer || token === code
      ? places[code].name.toLowerCase()
      : token;
  }).toLowerCase();
  for (const k of codes) {
    const match = new RegExp("\\b" + places[k].name.toLowerCase() + "\\b").exec(
      query,
    );
    if (match) {
      found.push({ k, i: match.index });
      query = query.replace(match[0], " ".repeat(match[0].length));
    }
  }
  const selection = found.sort((x, y) => x.i - y.i).map((x) => x.k);
  if (selection.length > 2) return [];
  query = query
    .replace(/\b(vs|versus|compare|in|and)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (
    !selection.length &&
    text.trim().length === 2 &&
    codes.includes(text.trim().toUpperCase())
  ) {
    selection.push(text.trim().toUpperCase());
    query = "";
  }
  const [a, b] = selection;
  const indicator = nationalTopic(query.replace(/^(?:national|the) /, ""));
  const local = a ?? (v.single ? v.a : undefined);
  const output = indicator === "gdp" || /^(?:state gdp|industry output|gdp by industry)$/.test(query);
  if (v.edition === review && output && !b && local && local !== "US" && !query.startsWith("national ")) {
    return [{
      title: "Economic output · " + places[local].name,
      view: { ...placeView(local, v.edition), output: true },
    }];
  }
  if (indicator) {
    const us = selection.length ? a === "US" && !b : v.single && v.a === "US";
    if (v.edition !== review || (!us && !/^national /.test(query)) ||
        selection.some((code) => code !== "US")) return [];
    return [{
      title: indicatorLabels[indicator] + " · United States",
      view: { ...placeView(), indicator },
    }];
  }
  const context =
    selection.length === 2
      ? { ...start, a, b, id: v.id, tab: v.tab }
      : a
        ? placeView(a, v.edition)
        : v.single
          ? placeView(v.a, v.edition)
          : { ...start, a: v.a, b: v.b };
  const label = context.single
    ? places[context.a].name
    : context.a + " vs " + context.b;
  if (!query) return selection.length ? [{ title: label, view: context }] : [];
  if (query === "spending")
    return ["total", "school"].map((id) => ({
      measure: true,
      title:
        (id === "total"
          ? "Consumer spending per person"
          : "School spending per pupil") +
        " · " +
        label,
      view: {
        ...context,
        tab: id === "total" ? "Spending" : "Education",
        id,
      },
    }));
  if (!selection.length)
    for (const k of states)
      if (places[k].name.toLowerCase().startsWith(query))
        results.push({
          title: places[k].name,
          view: placeView(k, v.edition),
        });
  for (const [id, m] of Object.entries(measures)) {
    if (["rent", "income", "jobs"].includes(query) && id !== query) continue;
    if (
      !(
        m.label +
        " " +
        (aliases[id] ?? "") +
        (m.unit === "growth" || m.unit === "points" ? " trend" : "")
      )
        .toLowerCase()
        .includes(query)
    )
      continue;
    const tab = Object.keys(tabs).find((t) => tabs[t].includes(id))!;
    results.push({
      measure: true,
      title: m.label + " · " + (tab === "Trends" ? "Trend · " : "") + label,
      view: { ...context, tab, id },
    });
  }
  return results.slice(0, 8);
}

export type Pick = { id: string; time: number };

export function historyKey(date?: Edition) {
  return date === review ? "atlas.picks.v1." + date : "atlas.picks.v1";
}

export function recentPicks(
  raw: string,
  date?: Edition,
  now = Date.now(),
): Pick[] {
  const { measures } = catalog(date);
  const picks: Pick[] = JSON.parse(raw);
  return picks
    .filter(
      (pick) =>
        typeof pick?.id === "string" &&
        Object.hasOwn(measures, pick.id) &&
        Number.isFinite(pick.time) &&
        pick.time <= now &&
        now - pick.time < 30 * 86400000,
    )
    .slice(-30);
}

export function spendingSearch(query: string) {
  return /^(?:where (?:do|does) (?:my |our |the |your )?(?:federal )?(?:tax(?:es| dollars| money)|spending) go|(?:federal |government )?(?:tax dollars|tax money)|(?:government|federal) spending)\??$/i.test(query);
}
