import {
  states,
  places,
  projects,
  tabs,
  measures,
  initial,
  type View,
} from "./atlas";
const aliases: Record<string, string> = {
  rent: "rent apartment",
  burden: "rent share rent burden affordability",
  home: "house prices home prices",
  income: "income",
  tax: "taxes property taxes",
  school: "schools school spending education",
  prices: "cost of living prices",
  food: "groceries grocery",
  health: "healthcare",
  jobs: "jobs hiring",
  total: "consumer spending",
};
export function search(text: string, v: View) {
  let query = text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const results: { title: string; view: View }[] = [];
  if (!query) return results;
  for (const [k, p] of Object.entries(projects)) {
    if (
      (p.name + " " + p.city).toLowerCase().includes(query) &&
      query.length >= 3
    )
      results.push({ title: p.name, view: { ...initial, story: k } });
  }
  const found: { k: string; i: number }[] = [];
  const codes = [...states, "US"].sort(
    (a, b) => places[b].name.length - places[a].name.length,
  );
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
  query = query
    .replace(/\b(vs|versus|compare|in|and)\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (
    !selection.length &&
    text.trim().length === 2 &&
    codes.includes(text.toUpperCase())
  ) {
    selection.push(text.toUpperCase());
    query = "";
  }
  const [a, b] = selection.length
    ? [selection[0], selection[1] ?? (selection[0] === "US" ? "WA" : "US")]
    : [v.a, v.b];
  if (!query && selection.length && a !== b)
    return [
      {
        title: places[a].name + " vs " + places[b].name,
        view: {
          ...initial,
          a,
          b,
          id: selection.length === 1 ? "income" : v.id,
          tab: selection.length === 1 ? "Overview" : v.tab,
        },
      },
    ];
  if (!query || a === b) return results;
  if (query === "spending")
    return ["total", "school"].map((id) => ({
      title:
        (id === "total"
          ? "Consumer spending per person"
          : "School spending per pupil") +
        " · " +
        a +
        " vs " +
        b,
      view: {
        a,
        b,
        tab: id === "total" ? "Spending" : "Education",
        id,
        story: "",
      },
    }));
  if (!selection.length)
    for (const k of states)
      if (places[k].name.toLowerCase().startsWith(query))
        results.push({
          title: places[k].name,
          view: { ...initial, a: k, b: "US", id: "income" },
        });
  for (const [id, m] of Object.entries(measures)) {
    if (query === "rent" && id !== "rent") continue;
    if (
      !(
        m.label +
        " " +
        (aliases[id] ?? "") +
        (m.unit === "growth" ? " trend" : "")
      )
        .toLowerCase()
        .includes(query)
    )
      continue;
    const tab = Object.keys(tabs).find((t) => tabs[t].includes(id))!;
    results.push({
      title:
        m.label + " · " + (tab === "Trends" ? "Trend · " : "") + a + " vs " + b,
      view: { a, b, tab, id, story: "" },
    });
  }
  return results.slice(0, 8);
}
