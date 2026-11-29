/**
 * A small insight engine for "Today's moves". It scores every state's job series and keeps one finding per pattern.
 * The data window is what BLS's keyless API returns (about ten years), and the copy says so.
 */
import { STATES } from "./geo";
import { jobs, monthLabel, type Source } from "./data";
import type { IconName, Family } from "./industries";

export type Insight = {
  tag: "RECORD" | "STREAK" | "TURN";
  place: string;
  title: string;
  big: string;
  bigNote: string;
  line: string;
  icon: IconName;
  family: Family;
  source: Source;
};

const firstMonth = jobs.places.US.jobs[0][0];

function fmtJobs(thousands: number): string {
  const n = Math.round(thousands * 1000);
  return `${n >= 0 ? "+" : "−"}${Math.abs(n).toLocaleString("en-US")}`;
}

/** Highest job count in the window, ranked by how far above the previous high. */
function record(): Insight | null {
  let best: { code: string; margin: number } | null = null;
  for (const s of STATES) {
    const series = jobs.places[s.abbr].jobs;
    const last = series[series.length - 1][1];
    const prevHigh = Math.max(...series.slice(0, -1).map((p) => p[1]));
    if (last > prevHigh) {
      const margin = (last - prevHigh) / prevHigh;
      if (!best || margin > best.margin) best = { code: s.abbr, margin };
    }
  }
  if (!best) return null;
  const st = STATES.find((s) => s.abbr === best!.code)!;
  const series = jobs.places[st.abbr].jobs;
  const last = series[series.length - 1];
  return {
    tag: "RECORD",
    place: st.abbr,
    title: `${st.name} jobs`,
    big: `${(last[1] / 1000).toFixed(2)} million`,
    bigNote: "jobs",
    line: `Most jobs in our data, which starts in ${monthLabel(firstMonth)}.`,
    icon: "person",
    family: "moving",
    source: jobs.source,
  };
}

/** Longest current run of monthly job gains. */
function streak(): Insight | null {
  let best: { code: string; n: number; total: number } | null = null;
  for (const s of STATES) {
    const v = jobs.places[s.abbr].jobs.map((p) => p[1]);
    let n = 0;
    for (let i = v.length - 1; i > 0 && v[i] > v[i - 1]; i--) n++;
    const total = v[v.length - 1] - v[v.length - 1 - n];
    if (n >= 3 && (!best || n > best.n || (n === best.n && total > best.total))) best = { code: s.abbr, n, total };
  }
  if (!best) return null;
  const st = STATES.find((s) => s.abbr === best!.code)!;
  return {
    tag: "STREAK",
    place: st.abbr,
    title: `${st.name} hiring`,
    big: `${best.n} months`,
    bigNote: "of job gains in a row",
    line: `The longest current run of any state: ${fmtJobs(best.total)} jobs in that time.`,
    icon: "trend",
    family: "moving",
    source: jobs.source,
  };
}

/** Jobs rose for the last 3 months after falling over the 12 months before that. */
function turn(): Insight | null {
  let best: { code: string; gain: number; prior: number } | null = null;
  for (const s of STATES) {
    const v = jobs.places[s.abbr].jobs.map((p) => p[1]);
    const n = v.length;
    if (n < 16) continue;
    const rising = v[n - 1] > v[n - 2] && v[n - 2] > v[n - 3] && v[n - 3] > v[n - 4];
    const prior = v[n - 4] - v[n - 16];
    if (rising && prior < 0) {
      const gain = v[n - 1] - v[n - 4];
      if (!best || gain / Math.abs(prior) > best.gain / Math.abs(best.prior)) best = { code: s.abbr, gain, prior };
    }
  }
  if (!best) return null;
  const st = STATES.find((s) => s.abbr === best!.code)!;
  return {
    tag: "TURN",
    place: st.abbr,
    title: `${st.name} jobs`,
    big: fmtJobs(best.gain),
    bigNote: "in three months",
    line: `Rising again after losing ${fmtJobs(best.prior).replace("−", "")} jobs over the year before.`,
    icon: "swap",
    family: "making",
    source: jobs.source,
  };
}

export function todaysMoves(): Insight[] {
  return [record(), streak(), turn()].filter((x): x is Insight => x != null);
}
