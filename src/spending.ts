import federal from "../data/spending/federal.json";

export const federalLabels = [
  "National defense",
  "Social Security",
  "Medicare",
  "Health",
  "Income security",
  "Veterans benefits and services",
  "Net interest",
  "Other, net",
];
export const stateLabels = [
  "Education",
  "Public welfare",
  "Highways",
  "Health",
  "Hospitals",
  "Corrections",
  "Other",
];
export const historyRows = federal.annual.map((row) => {
  const [year, total] = row;
  const amounts = row.slice(2, 9);
  amounts.push(total - amounts.reduce((a, b) => a + b, 0));
  return { year, total, amounts, offset: row[12] };
});

export function share(value: number, total: number) {
  const percent = (100 * value) / total;
  if (percent > 0 && percent < 0.1) return "<0.1";
  return percent.toFixed(1);
}

export const milestones = [
  { year: 1945, category: 0, text: "Defense took 89.5¢ of each dollar." },
  { year: 1966, category: 2, text: "First Medicare outlays in the series." },
  { year: 1993, category: 1, text: "Social Security passed defense." },
  { year: 2024, category: 6, text: "Net interest passed defense." },
];
