import data from "../data/state-gdp/2026-12-23/summary.json";
import history from "../data/state-gdp/2026-12-23/growth-history.json";
import industryBreakdown from "../data/state-gdp/2026-12-23/industry-breakdown.json";

type StateGDP = (typeof data.places)[keyof typeof data.places];
export const stateGDP: Partial<Record<string, StateGDP>> = data.places;
export const { release, sectorCount } = data;
export const { years: gdpYears, axisLimit } = history;
export const gdpHistory: Partial<Record<string, number[]>> = history.places;
export const latestGDPYear = gdpYears[gdpYears.length - 1];

export const gdpSectors = [
  ["11", "Agriculture, forestry, fishing and hunting"],
  ["21", "Mining, quarrying, and oil and gas extraction"],
  ["22", "Utilities"],
  ["23", "Construction"],
  ["31-33", "Manufacturing"],
  ["42", "Wholesale trade"],
  ["44-45", "Retail trade"],
  ["48-49", "Transportation and warehousing"],
  ["51", "Information"],
  ["52", "Finance and insurance"],
  ["53", "Real estate and rental and leasing"],
  ["54", "Professional, scientific, and technical services"],
  ["55", "Management of companies and enterprises"],
  ["56", "Administrative and support and waste management and remediation services"],
  ["61", "Educational services"],
  ["62", "Health care and social assistance"],
  ["71", "Arts, entertainment, and recreation"],
  ["72", "Accommodation and food services"],
  ["81", "Other services (except government and government enterprises)"],
  ["92", "Government and government enterprises"],
] as const;

export type GDPSector = (typeof gdpSectors)[number][0];
export const defaultGDPSector: GDPSector = "31-33";
export const gdpSectorNames = Object.fromEntries(gdpSectors) as Record<GDPSector, string>;

export type IndustryShare = { name: string; share: number };
export const gdpIndustryBreakdowns: Partial<Record<string, { industries: IndustryShare[]; withheld: string[] }>> = industryBreakdown;

export function industryGDPShare(code: string, sector: GDPSector) {
  const name = gdpSectorNames[sector];
  return stateGDP[code]?.industries.find((entry) => entry.name === name)?.share
    ?? gdpIndustryBreakdowns[code]?.industries.find((entry) => entry.name === name)?.share;
}

export function formatGDPShare(share: number) {
  return Number.isFinite(share) ? `${share.toFixed(1)}%` : "Withheld";
}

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
