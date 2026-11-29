/**
 * Checked queries: the only way any number reaches the screen.
 * The guide (AI) picks one of these and fills its arguments; it never writes numbers itself.
 */
import { STATES, byAbbr, placeName } from "./geo";
import {
  gdp, io, jobs, gdpGrowth, jobsGrowth12m, unemploymentRate, sectorShare, monthLabel, JOBS_PERIOD, type Source,
} from "./data";
import { LINES, SECTORS, lineByCode, sectorByKey, type Family, type IconName } from "./industries";
import { computeThread, type ThreadInputs, type ThreadResult } from "./thread";

export const METRIC_KEYS = ["jobs_growth", "gdp_growth", "unemployment", "industry_share"] as const;
export type MetricKey = (typeof METRIC_KEYS)[number];

const LINE_TO_SECTOR = new Map(LINES.map((l) => [l.line, l.sector]));

type MetricDef = {
  label: string; // plain words, e.g. "Job growth"
  period: string;
  source: Source;
  higherIsBetter: boolean;
  value: (code: string, industry?: string) => number | null;
  format: (v: number) => string;
};

const signed = (v: number, d = 1) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(d)}%`;

export const METRICS: Record<MetricKey, MetricDef> = {
  jobs_growth: {
    label: "Job growth",
    period: `${monthLabel(JOBS_PERIOD.start)} to ${monthLabel(JOBS_PERIOD.end)}`,
    source: jobs.source,
    higherIsBetter: true,
    value: (c) => jobsGrowth12m(c),
    format: (v) => signed(v),
  },
  gdp_growth: {
    label: "Economic growth",
    period: `${gdp.source.asOf}, vs a year earlier`,
    source: gdp.source,
    higherIsBetter: true,
    value: (c) => gdpGrowth(c),
    format: (v) => signed(v),
  },
  unemployment: {
    label: "Jobless rate",
    period: monthLabel(jobs.source.asOf),
    source: jobs.source,
    higherIsBetter: false,
    value: (c) => unemploymentRate(c),
    format: (v) => `${v.toFixed(1)}%`,
  },
  industry_share: {
    label: "Share of the economy",
    period: gdp.source.asOf,
    source: gdp.source,
    higherIsBetter: true,
    value: (c, industry) => {
      const s = industry ? sectorByKey.get(industry) : undefined;
      return s ? sectorShare(c, s.code, LINE_TO_SECTOR) : null;
    },
    format: (v) => `${v.toFixed(0)}%`,
  },
};

export function metricLabel(metric: MetricKey, industry?: string): string {
  if (metric === "industry_share") {
    const s = industry ? sectorByKey.get(industry) : undefined;
    return s ? `${s.name}' share of the economy` : METRICS.industry_share.label;
  }
  return METRICS[metric].label;
}

export class QueryError extends Error {}

/** Every state's value for a metric, so the map can color by the answer's own metric. */
function allValues(def: MetricDef, industry?: string): Record<string, number> {
  const out: Record<string, number> = {};
  for (const s of STATES) {
    const v = def.value(s.abbr, industry);
    if (v != null) out[s.abbr] = v;
  }
  return out;
}

// ------------------------------------------------------------------ rank_places

export type RankRow = { code: string; name: string; value: number; display: string };
export type RankingResult = {
  kind: "ranking";
  metric: MetricKey;
  industry?: string;
  label: string;
  period: string;
  order: "highest" | "lowest";
  rows: RankRow[];
  us: RankRow | null;
  all: Record<string, number>;
  higherIsBetter: boolean;
  source: Source;
  vars: Record<string, string>;
};

export function rank_places(args: { metric: MetricKey; industry?: string; order?: "highest" | "lowest"; top?: number }): RankingResult {
  const def = METRICS[args.metric];
  if (!def) throw new QueryError(`unknown metric ${args.metric}`);
  if (args.metric === "industry_share" && !sectorByKey.has(args.industry ?? "")) throw new QueryError("industry_share needs an industry");
  const order = args.order ?? (def.higherIsBetter ? "highest" : "lowest");
  const top = Math.min(Math.max(args.top ?? 5, 1), 10);
  const all = STATES.map((s) => ({ code: s.abbr, name: s.name, value: def.value(s.abbr, args.industry) }))
    .filter((r): r is { code: string; name: string; value: number } => r.value != null)
    .sort((a, b) => (order === "highest" ? b.value - a.value : a.value - b.value));
  const rows = all.slice(0, top).map((r) => ({ ...r, display: def.format(r.value) }));
  const usV = def.value("US", args.industry);
  const us = usV == null ? null : { code: "US", name: "US average", value: usV, display: def.format(usV) };

  const vars: Record<string, string> = { metric: metricLabel(args.metric, args.industry).toLowerCase(), period: def.period };
  rows.forEach((r, i) => {
    vars[`${i + 1}.name`] = r.name;
    vars[`${i + 1}.value`] = r.display;
    if (us && us.value > 0 && r.value > 0) vars[`${i + 1}.vs_us`] = (r.value / us.value).toFixed(1);
  });
  if (us) vars["us.value"] = us.display;
  return { kind: "ranking", metric: args.metric, industry: args.industry, label: metricLabel(args.metric, args.industry), period: def.period, order, rows, us, all: allValues(def, args.industry), higherIsBetter: def.higherIsBetter, source: def.source, vars };
}

// ------------------------------------------------------------------ compare

export type ComparisonResult = {
  kind: "comparison";
  metric: MetricKey;
  industry?: string;
  label: string;
  period: string;
  a: RankRow;
  b: RankRow;
  us: RankRow | null;
  all: Record<string, number>;
  higherIsBetter: boolean;
  source: Source;
  vars: Record<string, string>;
};

function placeRow(code: string, def: MetricDef, industry?: string): RankRow {
  const v = def.value(code, industry);
  if (v == null) throw new QueryError(`no data for ${code}`);
  return { code, name: code === "US" ? "United States" : byAbbr.get(code)!.name, value: v, display: def.format(v) };
}

export function compare(args: { placeA: string; placeB: string; metric: MetricKey; industry?: string }): ComparisonResult {
  const def = METRICS[args.metric];
  if (!def) throw new QueryError(`unknown metric ${args.metric}`);
  for (const p of [args.placeA, args.placeB]) if (p !== "US" && !byAbbr.has(p)) throw new QueryError(`unknown place ${p}`);
  const a = placeRow(args.placeA, def, args.industry);
  const b = placeRow(args.placeB, def, args.industry);
  const usV = def.value("US", args.industry);
  const us = usV == null ? null : { code: "US", name: "US average", value: usV, display: def.format(usV) };
  const better = def.higherIsBetter ? (a.value >= b.value ? a : b) : a.value <= b.value ? a : b;
  const tie = a.display === b.display;
  const vars = {
    "a.name": a.name, "a.value": a.display, "b.name": b.name, "b.value": b.display,
    "leader.name": tie ? "neither" : better.name, metric: metricLabel(args.metric, args.industry).toLowerCase(), period: def.period,
    ...(us ? { "us.value": us.display } : {}),
  };
  return { kind: "comparison", metric: args.metric, industry: args.industry, label: metricLabel(args.metric, args.industry), period: def.period, a, b, us, all: allValues(def, args.industry), higherIsBetter: def.higherIsBetter, source: def.source, vars };
}

// ------------------------------------------------------------------ industry_mix

export type MixRow = { line: string; name: string; technical: string; share: number; display: string; icon: IconName; family: Family };
export type MixResult = { kind: "mix"; place: string; placeName: string; rows: MixRow[]; more: MixRow[]; source: Source; vars: Record<string, string> };

export function industry_mix(args: { place: string; top?: number }): MixResult {
  const mix = gdp.places[args.place]?.mix;
  if (!mix) throw new QueryError(`unknown place ${args.place}`);
  const all = Object.entries(mix)
    .map(([line, share]) => ({ ...lineByCode.get(line)!, share, display: `${share.toFixed(0)}%` }))
    .filter((r) => r.name && r.line !== "83") // government is shown separately; it is not something a place "makes"
    .sort((a, b) => b.share - a.share);
  const top = Math.min(Math.max(args.top ?? 4, 1), 8);
  const rows = all.slice(0, top);
  const vars: Record<string, string> = { place: placeName(args.place) };
  rows.forEach((r, i) => {
    vars[`${i + 1}.name`] = r.name.toLowerCase();
    vars[`${i + 1}.share`] = r.display;
  });
  return { kind: "mix", place: args.place, placeName: placeName(args.place), rows, more: all.slice(top), source: gdp.source, vars };
}

// ------------------------------------------------------------------ pull_thread

export type { ThreadResult, RippleRow, StateImpact } from "./thread";

/** Everything the browser needs to run pull_thread itself (small: a 15x15 matrix and state shares). */
export function threadInputs(): ThreadInputs {
  const stateShares: Record<string, Record<string, number>> = {};
  const stateNames: Record<string, string> = {};
  for (const s of STATES) {
    stateNames[s.abbr] = s.name;
    stateShares[s.abbr] = Object.fromEntries(SECTORS.map((sec) => [sec.code, sectorShare(s.abbr, sec.code, LINE_TO_SECTOR) ?? 0]));
  }
  return { codes: io.codes, L: io.L, output: io.output, stateShares, stateNames, source: io.source };
}

let cachedInputs: ThreadInputs | null = null;

export function pull_thread(args: { industry: string; change: number }): ThreadResult {
  cachedInputs ??= threadInputs();
  const r = computeThread(cachedInputs, args.industry, args.change);
  if (!r) throw new QueryError(`unknown industry ${args.industry}`);
  return r;
}

export type QueryResult = RankingResult | ComparisonResult | MixResult | ThreadResult;
