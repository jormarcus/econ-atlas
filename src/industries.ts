import { industries } from "./profile";

export type Leaders = Record<string, { name: string; share: number }[]>;

// The pinned extract contains only codes and integer counts, with no quoted fields.
export function leadingIndustries(csv: string): Leaders {
  const areas = new Map<string, Map<string, number>>();
  for (const row of csv.trim().split(/\r?\n/).slice(1)) {
    const [area, owner, code, year, period, flag, count] = row.split(",");
    if (
      owner !== "5" ||
      year !== "2025" ||
      period !== "A" ||
      flag ||
      !/^\d+$/.test(count)
    )
      continue;
    const key = area.slice(0, 2);
    if (!areas.has(key)) areas.set(key, new Map());
    areas.get(key)!.set(code, Number(count));
  }
  const result: Leaders = {};
  for (const [area, counts] of areas) {
    const total = counts.get("10");
    if (!total) continue;
    result[area] = [...counts]
      .filter(([code]) => Object.hasOwn(industries, code))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([code, count]) => ({
        name: industries[code],
        share: (100 * count) / total,
      }));
  }
  return result;
}
