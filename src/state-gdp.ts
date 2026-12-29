import data from "../data/state-gdp/2026-12-23/summary.json";

type StateGDP = (typeof data.places)[keyof typeof data.places];
export const stateGDP: Partial<Record<string, StateGDP>> = data.places;
export const { release, sectorCount } = data;

const signedPercent = new Intl.NumberFormat("en-US", {
  style: "percent",
  signDisplay: "exceptZero",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatRealGrowth(rate: number) {
  return Number.isFinite(rate) ? signedPercent.format(rate / 100) : "Unavailable";
}
