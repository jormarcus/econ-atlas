/**
 * Pull-a-thread math, with no data imports so it can run in the browser.
 *
 * BEA's total requirements table is already the Leontief inverse L, so we only multiply.
 * Shocking industry j's output by p: delta_x = L[:, j] / L[j][j] * p * x_j. Each industry's change is reported as a
 * percent of its own output. State impacts weight those changes by each state's industry mix (national links,
 * so it is the typical US pattern, not state-specific supply chains).
 */
import { SECTORS, sectorByKey, type Family, type IconName } from "./industries";
import type { Source } from "./data";

export type ThreadInputs = {
  codes: string[];
  L: number[][];
  output: number[];
  /** state abbr -> sector code -> share of state GDP, percent */
  stateShares: Record<string, Record<string, number>>;
  stateNames: Record<string, string>;
  source: Source;
};

export type RippleRow = { key: string; name: string; changePct: number; display: string; icon: IconName; family: Family };
export type StateImpact = { code: string; name: string; impact: number };
export type ThreadResult = {
  kind: "thread";
  industry: string;
  industryName: string;
  change: number;
  ripple: RippleRow[];
  states: StateImpact[]; // sorted by size of impact
  source: Source;
  vars: Record<string, string>;
};

export function signedPct(v: number, d = 1): string {
  const r = Number(v.toFixed(d));
  if (r === 0) return "0%";
  return `${r > 0 ? "+" : "−"}${Math.abs(r).toFixed(d)}%`;
}

export function computeThread(inp: ThreadInputs, industry: string, rawChange: number): ThreadResult | null {
  const sector = sectorByKey.get(industry);
  if (!sector) return null;
  const change = Math.max(-30, Math.min(30, Math.round(rawChange)));
  const j = inp.codes.indexOf(sector.code);
  const p = change / 100;
  const pct = inp.codes.map((_, i) => (((inp.L[i][j] / inp.L[j][j]) * p * inp.output[j]) / inp.output[i]) * 100);

  const ripple = SECTORS.map((s) => {
    const i = inp.codes.indexOf(s.code);
    return { key: s.key, name: s.name, changePct: pct[i], display: signedPct(pct[i]), icon: s.icon, family: s.family };
  })
    .filter((r) => r.key !== sector.key)
    .sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct));

  const states = Object.entries(inp.stateShares)
    .map(([code, shares]) => {
      let impact = 0;
      inp.codes.forEach((c, i) => (impact += ((shares[c] ?? 0) / 100) * pct[i]));
      return { code, name: inp.stateNames[code], impact };
    })
    .sort((a, b) => Math.abs(b.impact) - Math.abs(a.impact));

  const vars: Record<string, string> = { industry: sector.name.toLowerCase(), change: signedPct(change, 0) };
  ripple.slice(0, 3).forEach((r, i) => {
    vars[`${i + 1}.name`] = r.name.toLowerCase();
    vars[`${i + 1}.change`] = r.display;
  });
  states.slice(0, 4).forEach((s, i) => (vars[`state${i + 1}.name`] = s.name));
  return { kind: "thread", industry: sector.key, industryName: sector.name, change, ripple, states, source: inp.source, vars };
}
