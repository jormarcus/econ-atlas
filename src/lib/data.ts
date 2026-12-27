/** Typed access to the JSON files in /data. Every figure in the app comes from here. */
import gdpJson from "../../data/bea-state-gdp.json";
import jobsJson from "../../data/bls-state-jobs.json";
import ioJson from "../../data/bea-io-sector.json";

export type Source = { agency: string; name: string; url: string; updated: string; asOf: string };

type GdpPlace = { growth: number | null; gdp: number | null; mix: Record<string, number> };
type JobsPlace = {
  unemployment: [string, number][];
  jobs: [string, number][];
  preliminaryFrom: string | null;
};

export const gdp = gdpJson as unknown as { source: Source; notes: Record<string, string>; places: Record<string, GdpPlace> };
export const jobs = jobsJson as unknown as { source: Source; notes: Record<string, string>; places: Record<string, JobsPlace> };
export const io = ioJson as unknown as {
  source: Source;
  notes: Record<string, string>;
  codes: string[];
  names: string[];
  L: number[][];
  output: number[];
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** "2026-10" -> "Oct 2026" */
export function monthLabel(period: string, long = false): string {
  const [y, m] = period.split("-");
  return `${(long ? MONTHS_LONG : MONTHS)[Number(m) - 1]} ${y}`;
}

/** Short source line, e.g. "BLS · Oct 2026". */
export function sourceLine(src: Source): string {
  const asOf = /^\d{4}-\d{2}$/.test(src.asOf) ? monthLabel(src.asOf) : src.asOf;
  return `${src.agency} · ${asOf}`;
}

export function latest<T>(arr: [string, T][]): [string, T] {
  return arr[arr.length - 1];
}

/** Percent change in nonfarm jobs over the last 12 months. */
export function jobsGrowth12m(code: string): number | null {
  const s = jobs.places[code]?.jobs;
  if (!s || s.length < 13) return null;
  const a = s[s.length - 1][1];
  const b = s[s.length - 13][1];
  return ((a - b) / b) * 100;
}

/** Change in jobs (thousands) over the last 12 months. */
export function jobsChange12m(code: string): number | null {
  const s = jobs.places[code]?.jobs;
  if (!s || s.length < 13) return null;
  return s[s.length - 1][1] - s[s.length - 13][1];
}

export function unemploymentRate(code: string): number | null {
  const s = jobs.places[code]?.unemployment;
  return s?.length ? latest(s)[1] : null;
}

export function gdpGrowth(code: string): number | null {
  return gdp.places[code]?.growth ?? null;
}

/** Share of a place's GDP (percent) from one IO sector, summing its BEA state lines. */
export function sectorShare(code: string, sectorCode: string, lineToSector: Map<string, string>): number | null {
  const mix = gdp.places[code]?.mix;
  if (!mix) return null;
  let total = 0;
  for (const [line, share] of Object.entries(mix)) if (lineToSector.get(line) === sectorCode) total += share;
  return total;
}

export const JOBS_PERIOD = {
  end: jobs.places.US.jobs[jobs.places.US.jobs.length - 1][0],
  start: jobs.places.US.jobs[jobs.places.US.jobs.length - 13][0],
};
