/** US state map in SVG (Albers USA, 975 x 610). Pure render: colors and overlays come in as props. */
import type { MapShapes } from "@/lib/map-shapes";

export type Hotspot = { code: string; label: string };

export function UsMap({
  shapes,
  fills,
  selected,
  highlighted = [],
  ranks,
  hotspots = [],
  viewBox,
  onSelect,
  label,
  compact = false,
}: {
  shapes: MapShapes;
  fills: Record<string, string>;
  selected?: string | null;
  highlighted?: string[];
  ranks?: Record<string, number>;
  hotspots?: Hotspot[];
  viewBox?: string;
  onSelect?: (code: string) => void;
  label: string;
  compact?: boolean;
}) {
  const byCode = new Map(shapes.states.map((s) => [s.code, s]));
  const sel = selected ? byCode.get(selected) : undefined;
  const hl = highlighted.map((c) => byCode.get(c)).filter((s) => s != null);
  return (
    <svg viewBox={viewBox ?? `0 0 ${shapes.width} ${shapes.height}`} role="img" aria-label={label} className="block h-full w-full" style={{ transition: "all 600ms ease" }}>
      <g>
        {shapes.states.map((s) => (
          <path
            key={s.code}
            d={s.d}
            className="ea-state"
            fill={fills[s.code] ?? "#1c2833"}
            stroke="#0e1216"
            strokeWidth={compact ? 1.2 : 0.8}
            onClick={onSelect ? () => onSelect(s.code) : undefined}
            style={onSelect ? { cursor: "pointer" } : undefined}
          >
            {!compact && <title>{s.name}</title>}
          </path>
        ))}
      </g>
      {hl.map((s) => (
        <path key={`hl-${s.code}`} d={s.d} fill="none" stroke="#5eead4" strokeWidth={2} pointerEvents="none" />
      ))}
      {sel && <path d={sel.d} fill="rgba(255,180,84,0.28)" stroke="#ffb454" strokeWidth={2.5} pointerEvents="none" />}
      {!compact && (
        <g pointerEvents="none" fontFamily="var(--font-sans)">
          {hotspots.map((h) => {
            const s = byCode.get(h.code);
            if (!s) return null;
            const right = s.cx < 700;
            return (
              <g key={`hs-${h.code}`}>
                <circle className="ea-pulse" cx={s.cx} cy={s.cy} r={6} fill="none" stroke="#5eead4" strokeWidth={2} />
                <circle cx={s.cx} cy={s.cy} r={5} fill="#5eead4" />
                <text x={right ? s.cx + 14 : s.cx - 14} y={s.cy + 5} textAnchor={right ? "start" : "end"} fontSize={15} fontWeight={600} fill="#e8edf2" stroke="#0e1216" strokeWidth={5} paintOrder="stroke" strokeLinejoin="round">
                  {h.label}
                </text>
              </g>
            );
          })}
          {ranks &&
            Object.entries(ranks).map(([code, n]) => {
              const s = byCode.get(code);
              if (!s) return null;
              return (
                <g key={`rk-${code}`}>
                  <circle cx={s.cx} cy={s.cy} r={11} fill="#0e1216" stroke="#5eead4" strokeWidth={2} />
                  <text x={s.cx} y={s.cy + 4.5} textAnchor="middle" fontSize={13} fontWeight={700} fill="#5eead4">{n}</text>
                </g>
              );
            })}
          {sel && (
            <text x={sel.cx} y={sel.cy + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#ffb454" stroke="#0e1216" strokeWidth={5} paintOrder="stroke" strokeLinejoin="round">
              {sel.name}
            </text>
          )}
        </g>
      )}
    </svg>
  );
}

/** Four-step quantile scale, as in the mock's legend. */
export const SCALE_COOL = ["#1c2833", "#2f5068", "#427394", "#6ba3c7"];
export const SCALE_WARM = ["#241f1a", "#4a3518", "#80561a", "#ffb454"];

export function quantileFills(values: Record<string, number | null>, colors: string[], invert = false): Record<string, string> {
  const entries = Object.entries(values).filter((e): e is [string, number] => e[1] != null);
  const sorted = entries.map((e) => e[1]).sort((a, b) => a - b);
  const q = (p: number) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  const cuts = [q(0.25), q(0.5), q(0.75)];
  const out: Record<string, string> = {};
  for (const [code, v] of entries) {
    let bin = cuts.filter((c) => v >= c).length;
    if (invert) bin = 3 - bin;
    out[code] = colors[bin];
  }
  return out;
}
