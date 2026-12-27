/** Server-side: turn us-atlas's pre-projected Albers USA states (975 x 610) into SVG path strings. */
import { geoPath } from "d3-geo";
import { feature, mesh } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";
import statesTopo from "us-atlas/states-albers-10m.json";
import { byFips } from "./geo";

export type StateShape = { code: string; name: string; d: string; cx: number; cy: number; bbox: [number, number, number, number] };
export type MapShapes = { states: StateShape[]; borders: string; width: number; height: number };

let cached: MapShapes | null = null;

export function mapShapes(): MapShapes {
  if (cached) return cached;
  const topo = statesTopo as unknown as Topology<{ states: GeometryCollection<{ name: string }> }>;
  const path = geoPath(); // null projection: coordinates are already projected
  const fc = feature(topo, topo.objects.states);
  const states = fc.features.flatMap((f) => {
    const info = byFips.get(String(f.id));
    if (!info) return [];
    const [cx, cy] = path.centroid(f);
    const [[x0, y0], [x1, y1]] = path.bounds(f);
    return [{ code: info.abbr, name: info.name, d: path(f) ?? "", cx, cy, bbox: [x0, y0, x1, y1] as [number, number, number, number] }];
  });
  const borders = path(mesh(topo, topo.objects.states, (a, b) => a !== b)) ?? "";
  cached = { states, borders, width: 975, height: 610 };
  return cached;
}
