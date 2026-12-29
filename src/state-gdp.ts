import data from "../data/state-gdp/2026-12-23/summary.json";
import history from "../data/state-gdp/2026-12-23/growth-history.json";

type StateGDP = (typeof data.places)[keyof typeof data.places];
export const stateGDP: Partial<Record<string, StateGDP>> = data.places;
export const { release, sectorCount } = data;
export const { years: gdpYears, axisLimit } = history;
export const gdpHistory: Partial<Record<string, number[]>> = history.places;
export const latestGDPYear = gdpYears[gdpYears.length - 1];

export function isHistoricalGDPYear(year: number | undefined): year is number {
  return year !== undefined && year !== latestGDPYear && gdpYears.includes(year);
}

const signedPercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "exceptZero",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatRealGrowth(rate: number) {
  return Number.isFinite(rate) ? signedPercent.format(rate / 100) : "Unavailable";
}
