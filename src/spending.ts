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
