/**
 * Industry catalog: plain names, icons and color families.
 * - SECTORS are BEA's 15 input-output sectors (used by pull_thread and industry shares).
 * - LINES are BEA state GDP (SQGDP2) line codes, mapped onto a sector (used for "What X makes").
 */

export type Family = "land" | "energy" | "making" | "moving" | "services" | "public";

export const FAMILY_COLORS: Record<Family, { fg: string; bg: string }> = {
  land: { fg: "#a3e635", bg: "#26330f" },
  energy: { fg: "#fca5a5", bg: "#3a1d1d" },
  making: { fg: "#ffb454", bg: "#3a2a12" },
  moving: { fg: "#5eead4", bg: "#12332f" },
  services: { fg: "#c4b5fd", bg: "#2a2440" },
  public: { fg: "#93c5fd", bg: "#1b2a3d" },
};

/** Line glyphs, 24x24, stroked. */
export const ICONS = {
  factory: "M3 21V10l6 4v-4l6 4V5h4v16z",
  house: "M4 11l8-7 8 7v9H4zM10 20v-6h4v6",
  health: "M4 4h16v16H4zM12 8v8M8 12h8",
  bank: "M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18",
  plant: "M12 21V9M12 9c-3-1-4-3-4-6 3 0 4 2 4 6zM12 9c3-1 4-3 4-6-3 0-4 2-4 6zM12 15c-3-1-4-3-4-5M12 15c3-1 4-3 4-5",
  flame: "M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z",
  bolt: "M13 2L4 14h7l-1 8 9-12h-7z",
  crane: "M4 21V4h10M4 4l10 6M14 4v4M18 8v4M2 21h12",
  truck: "M2 7h11v9H2zM13 10h5l3 3v3h-8zM7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  boxes: "M3 13h8v8H3zM13 13h8v8h-8zM8 3h8v8H8z",
  cart: "M3 4h2l3 11h10l3-8H7M9 20h.01M17 20h.01",
  screen: "M3 5h18v11H3zM8 20h8M12 16v4",
  briefcase: "M3 8h18v12H3zM9 8V5h6v3M3 13h18",
  school: "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5",
  ticket: "M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 0 0-4V4H3zM13 4v16",
  food: "M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 7 0 8v10",
  wrench: "M14 6a4 4 0 0 0-5 5l-6 6 3 3 6-6a4 4 0 0 0 5-5l-2 2-2-2z",
  capitol: "M4 21h16M6 18V11M10 18V11M14 18V11M18 18V11M3 11h18M12 3l8 5H4z",
  hq: "M5 21V3h10v18M15 9h4v12M8 7h2M8 11h2M8 15h2",
  clipboard: "M8 4h8v3H8zM6 5H4v16h16V5h-2M8 12h8M8 16h5",
  tag: "M3 12V4h8l10 10-8 8zM7.5 8.5h.01",
  person: "M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 4-7 8-7s8 3 8 7",
  trend: "M3 17l6-6 4 4 8-9",
  swap: "M4 8h13l-3-3M20 16H7l3 3",
  arrow: "M5 12h14M13 6l6 6-6 6",
} as const;
export type IconName = keyof typeof ICONS;

export type Sector = {
  code: string; // BEA IO sector code
  key: string; // stable id used by queries and the guide
  name: string; // everyday words
  technical: string; // BEA label, shown behind a tap
  icon: IconName;
  family: Family;
};

export const SECTORS: Sector[] = [
  { code: "11", key: "farming", name: "Farming", technical: "Agriculture, forestry, fishing, and hunting (NAICS 11)", icon: "plant", family: "land" },
  { code: "21", key: "mining", name: "Mining, oil and gas", technical: "Mining (NAICS 21)", icon: "flame", family: "energy" },
  { code: "22", key: "utilities", name: "Power and water", technical: "Utilities (NAICS 22)", icon: "bolt", family: "energy" },
  { code: "23", key: "construction", name: "Construction", technical: "Construction (NAICS 23)", icon: "crane", family: "making" },
  { code: "31G", key: "factories", name: "Factories", technical: "Manufacturing (NAICS 31-33)", icon: "factory", family: "making" },
  { code: "42", key: "wholesale", name: "Wholesale", technical: "Wholesale trade (NAICS 42)", icon: "boxes", family: "moving" },
  { code: "44RT", key: "stores", name: "Stores", technical: "Retail trade (NAICS 44-45)", icon: "cart", family: "moving" },
  { code: "48TW", key: "trucking", name: "Trucking and shipping", technical: "Transportation and warehousing (NAICS 48-49)", icon: "truck", family: "moving" },
  { code: "51", key: "tech_media", name: "Tech and media", technical: "Information (NAICS 51)", icon: "screen", family: "services" },
  { code: "FIRE", key: "finance_real_estate", name: "Banks, insurance and real estate", technical: "Finance, insurance, real estate, rental, and leasing (NAICS 52-53)", icon: "bank", family: "services" },
  { code: "PROF", key: "business_services", name: "Business services", technical: "Professional and business services (NAICS 54-56)", icon: "briefcase", family: "services" },
  { code: "6", key: "schools_health", name: "Schools and health care", technical: "Educational services, health care, and social assistance (NAICS 61-62)", icon: "health", family: "services" },
  { code: "7", key: "fun_food", name: "Fun, hotels and food", technical: "Arts, entertainment, recreation, accommodation, and food services (NAICS 71-72)", icon: "food", family: "services" },
  { code: "81", key: "other_services", name: "Other services", technical: "Other services, except government (NAICS 81)", icon: "wrench", family: "services" },
  { code: "G", key: "government", name: "Government", technical: "Government (federal, state and local)", icon: "capitol", family: "public" },
];

export const sectorByKey = new Map(SECTORS.map((s) => [s.key, s]));
export const sectorByCode = new Map(SECTORS.map((s) => [s.code, s]));

export type Line = { line: string; name: string; technical: string; sector: string; icon: IconName; family: Family };

export const LINES: Line[] = [
  { line: "3", name: "Farming", technical: "Agriculture, forestry, fishing and hunting", sector: "11", icon: "plant", family: "land" },
  { line: "6", name: "Mining, oil and gas", technical: "Mining, quarrying, and oil and gas extraction", sector: "21", icon: "flame", family: "energy" },
  { line: "10", name: "Power and water", technical: "Utilities", sector: "22", icon: "bolt", family: "energy" },
  { line: "11", name: "Construction", technical: "Construction", sector: "23", icon: "crane", family: "making" },
  { line: "12", name: "Factories", technical: "Manufacturing", sector: "31G", icon: "factory", family: "making" },
  { line: "34", name: "Wholesale", technical: "Wholesale trade", sector: "42", icon: "boxes", family: "moving" },
  { line: "35", name: "Stores", technical: "Retail trade", sector: "44RT", icon: "cart", family: "moving" },
  { line: "36", name: "Trucking and shipping", technical: "Transportation and warehousing", sector: "48TW", icon: "truck", family: "moving" },
  { line: "45", name: "Tech and media", technical: "Information", sector: "51", icon: "screen", family: "services" },
  { line: "51", name: "Banks and insurance", technical: "Finance and insurance", sector: "FIRE", icon: "bank", family: "services" },
  { line: "56", name: "Real estate", technical: "Real estate and rental and leasing", sector: "FIRE", icon: "house", family: "services" },
  { line: "60", name: "Professional services", technical: "Professional, scientific, and technical services", sector: "PROF", icon: "briefcase", family: "services" },
  { line: "64", name: "Company headquarters", technical: "Management of companies and enterprises", sector: "PROF", icon: "hq", family: "services" },
  { line: "65", name: "Office support", technical: "Administrative and support and waste management", sector: "PROF", icon: "clipboard", family: "services" },
  { line: "69", name: "Schools", technical: "Educational services", sector: "6", icon: "school", family: "services" },
  { line: "70", name: "Health care", technical: "Health care and social assistance", sector: "6", icon: "health", family: "services" },
  { line: "76", name: "Arts and recreation", technical: "Arts, entertainment, and recreation", sector: "7", icon: "ticket", family: "services" },
  { line: "79", name: "Hotels and restaurants", technical: "Accommodation and food services", sector: "7", icon: "food", family: "services" },
  { line: "82", name: "Other services", technical: "Other services (except government)", sector: "81", icon: "wrench", family: "services" },
  { line: "83", name: "Government", technical: "Government and government enterprises", sector: "G", icon: "capitol", family: "public" },
];

export const lineByCode = new Map(LINES.map((l) => [l.line, l]));
