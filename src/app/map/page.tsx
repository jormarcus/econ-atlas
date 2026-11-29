import { MapApp, type LayerData, type PlaceSummary } from "@/components/MapApp";
import type { Hotspot } from "@/components/UsMap";
import { gdp, gdpGrowth, jobs, jobsGrowth12m, unemploymentRate } from "@/lib/data";
import { STATES, byAbbr } from "@/lib/geo";
import { todaysMoves } from "@/lib/insights";
import { mapShapes } from "@/lib/map-shapes";
import { METRICS, industry_mix, threadInputs } from "@/lib/queries";
import { PRESETS } from "@/lib/presets";
import { sectorByKey } from "@/lib/industries";

export const metadata = { title: "Map · Econ Atlas" };

type Search = { q?: string; answer?: string; place?: string; thread?: string };

export default async function MapPage({ searchParams }: { searchParams: Promise<Search> }) {
  const sp = await searchParams;
  const codes = ["US", ...STATES.map((s) => s.abbr)];

  const places: Record<string, PlaceSummary> = {};
  for (const code of codes) {
    const g = gdpGrowth(code);
    const u = unemploymentRate(code);
    const j = jobsGrowth12m(code);
    places[code] = {
      code,
      name: code === "US" ? "United States" : byAbbr.get(code)!.name,
      kind: code === "US" ? "Country" : "State",
      stats: [
        { label: "Growth", display: g == null ? "n/a" : METRICS.gdp_growth.format(g), title: `Real GDP, ${METRICS.gdp_growth.period} (BEA)` },
        { label: "Jobless", display: u == null ? "n/a" : METRICS.unemployment.format(u), title: `Unemployment rate, ${METRICS.unemployment.period} (BLS)` },
        { label: "Job growth", display: j == null ? "n/a" : METRICS.jobs_growth.format(j), title: `Nonfarm jobs, ${METRICS.jobs_growth.period} (BLS)` },
      ],
      statsSource: `Growth: BEA · ${METRICS.gdp_growth.period}. Jobless and job growth: BLS · ${METRICS.unemployment.period}.`,
      mix: industry_mix({ place: code, top: 4 }),
    };
  }

  const layer = (key: "gdp_growth" | "jobs_growth", title: string, why: string): LayerData => ({
    title,
    why,
    period: METRICS[key].period,
    source: METRICS[key].source,
    values: Object.fromEntries(STATES.map((s) => [s.abbr, METRICS[key].value(s.abbr)])),
  });

  const layers = {
    growth: layer("gdp_growth", "Economic growth by state", "Growth means more is being made and sold, after taking out price changes."),
    jobs: layer("jobs_growth", "Job growth by state", "More jobs usually means more paychecks being spent in that state."),
  };

  const hotspots: Hotspot[] = todaysMoves().map((m) => ({
    code: m.place,
    label: m.tag === "RECORD" ? "Most jobs in our data" : m.tag === "STREAK" ? `${m.big} of job gains` : "Jobs turning up",
  }));

  const initialAnswer = sp.answer && PRESETS[sp.answer] ? PRESETS[sp.answer]() : null;
  const initialPlace = sp.place && places[sp.place.toUpperCase()] ? sp.place.toUpperCase() : "US";
  const initialThread = sp.thread && sectorByKey.has(sp.thread) ? sp.thread : null;

  return (
    <MapApp
      shapes={mapShapes()}
      places={places}
      layers={layers}
      hotspots={hotspots}
      thread={threadInputs()}
      initial={{ answer: initialAnswer, question: sp.q ?? null, place: initialPlace, thread: initialThread }}
      dataNote={`Real data: BEA (${gdp.source.asOf}), BLS (${METRICS.unemployment.period})`}
      jobsSource={jobs.source}
    />
  );
}
