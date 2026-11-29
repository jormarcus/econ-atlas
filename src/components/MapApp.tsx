"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AnswerSpec } from "@/lib/answer";
import type { Source } from "@/lib/data";
import type { MapShapes } from "@/lib/map-shapes";
import type { MixResult } from "@/lib/queries";
import { computeThread, type ThreadInputs } from "@/lib/thread";
import { SECTORS, FAMILY_COLORS, type IconName } from "@/lib/industries";
import { Slider } from "@/components/ui/slider";
import { Glyph, Header, SourceNote } from "./bits";
import { ComparisonBlock, MixBlock, RankingBars, RippleList, feltMostSentence } from "./blocks";
import { SCALE_COOL, SCALE_WARM, UsMap, quantileFills, type Hotspot } from "./UsMap";
import { cn } from "@/lib/utils";

export type PlaceSummary = {
  code: string;
  name: string;
  kind: "State" | "Country";
  stats: { label: string; display: string; title: string }[];
  statsSource: string;
  mix: MixResult;
};
export type LayerData = { title: string; why: string; period: string; source: Source; values: Record<string, number | null> };
type LayerKey = "growth" | "jobs";
type Mode = "place" | "answer" | "thread" | "loading" | "message";

const WHY: Record<string, string> = {
  jobs_growth: "More jobs usually means more paychecks being spent in that state.",
  gdp_growth: "Growth means more is being made and sold, after taking out price changes.",
  unemployment: "A lower jobless rate means more of the people who want work have it.",
  industry_share: "A bigger share means more of the state's paychecks depend on that industry.",
};

const RAIL: { key: LayerKey | "prices" | "housing" | "flows"; label: string; icon: IconName }[] = [
  { key: "growth", label: "Growth", icon: "trend" },
  { key: "jobs", label: "Jobs", icon: "person" },
  { key: "prices", label: "Prices", icon: "tag" },
  { key: "housing", label: "Housing", icon: "house" },
  { key: "flows", label: "Flows", icon: "swap" },
];

export function MapApp(props: {
  shapes: MapShapes;
  places: Record<string, PlaceSummary>;
  layers: Record<LayerKey, LayerData>;
  hotspots: Hotspot[];
  thread: ThreadInputs;
  initial: { answer: AnswerSpec | null; question: string | null; place: string; thread: string | null };
  dataNote: string;
  jobsSource: Source;
}) {
  const { shapes, places, layers, hotspots, initial } = props;
  const [layer, setLayer] = useState<LayerKey>("growth");
  const [place, setPlace] = useState(initial.place);
  const [mode, setMode] = useState<Mode>(initial.answer ? "answer" : initial.thread ? "thread" : "place");
  const [answer, setAnswer] = useState<AnswerSpec | null>(initial.answer);
  const [message, setMessage] = useState<{ title: string; body: React.ReactNode } | null>(null);
  const [threadIndustry, setThreadIndustry] = useState(initial.thread ?? "factories");
  const [threadChange, setThreadChange] = useState(-10);
  const [ask, setAsk] = useState("");
  const [zoomTo, setZoomTo] = useState<string[] | null>(null);
  const asked = useRef(false);

  const threadResult = useMemo(() => computeThread(props.thread, threadIndustry, threadChange), [props.thread, threadIndustry, threadChange]);

  const runAsk = useCallback(
    async (question: string) => {
      setMode("loading");
      setAsk(question);
      try {
        const res = await fetch("/api/guide", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question, place }),
        });
        const json = await res.json();
        if (!res.ok) {
          setMessage(errorMessage(json.error));
          setMode("message");
          return;
        }
        const a = json.answer as AnswerSpec;
        setAnswer(a);
        if (a.result?.kind === "thread" && (a.actions.includes("openThread") || a.blocks.includes("threadResult"))) {
          setThreadIndustry(a.result.industry);
          setThreadChange(a.result.change);
        }
        setZoomTo(a.actions.includes("flyTo") ? answerPlaces(a) : null);
        setMode("answer");
      } catch {
        setMessage(errorMessage("network"));
        setMode("message");
      }
    },
    [place],
  );

  useEffect(() => {
    if (initial.question && !asked.current) {
      asked.current = true;
      void runAsk(initial.question);
    }
  }, [initial.question, runAsk]);

  const runCompare = async () => {
    setMode("loading");
    const res = await fetch("/api/query", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        question: `${places[place].name} vs the US`,
        query: { name: "compare", placeA: place, placeB: "US", metric: layer === "jobs" ? "jobs_growth" : "gdp_growth", industry: null, order: null, top: null, place: null, change: null },
      }),
    });
    const json = await res.json();
    if (res.ok) {
      setAnswer(json.answer);
      setZoomTo(null);
      setMode("answer");
    } else {
      setMessage(errorMessage(json.error));
      setMode("message");
    }
  };

  // ---- map state derived from mode
  const showThread = mode === "thread" || (mode === "answer" && answer?.result?.kind === "thread");
  const activeThread = mode === "answer" && answer?.result?.kind === "thread" ? answer.result : threadResult;
  const L = layers[layer];
  let fills: Record<string, string>;
  let title: string;
  let legend: [string, string, string[]];
  if (showThread && activeThread) {
    fills = quantileFills(Object.fromEntries(activeThread.states.map((s) => [s.code, Math.abs(s.impact)])), SCALE_WARM);
    title = `Where ${activeThread.industryName.toLowerCase()} ${activeThread.change < 0 ? "making less" : "making more"} is felt most`;
    legend = ["Less", "More", SCALE_WARM];
  } else if (mode === "answer" && (answer?.result?.kind === "ranking" || answer?.result?.kind === "comparison")) {
    const r = answer.result;
    fills = quantileFills(r.all, SCALE_COOL, !r.higherIsBetter);
    title = `${r.label} by state, ${r.period}`;
    legend = r.higherIsBetter ? ["Lower", "Higher", SCALE_COOL] : ["Higher", "Lower", SCALE_COOL];
  } else {
    fills = quantileFills(L.values, SCALE_COOL);
    title = `${L.title}, ${L.period}`;
    legend = ["Slower", "Faster", SCALE_COOL];
  }
  const ans = mode === "answer" ? answer : null;
  // When an answer colors the map by its own metric, the rail shows which layer that is (or none).
  const answerMetric = ans?.result && (ans.result.kind === "ranking" || ans.result.kind === "comparison") ? ans.result.metric : null;
  const answerMetricLayer: LayerKey | null | undefined =
    answerMetric == null ? undefined : answerMetric === "jobs_growth" ? "jobs" : answerMetric === "gdp_growth" ? "growth" : null;
  const highlighted = ans ? answerPlaces(ans) : [];
  const ranks = ans?.result?.kind === "ranking" ? Object.fromEntries(ans.result.rows.map((r, i) => [r.code, i + 1])) : undefined;
  const selected = mode === "place" || mode === "thread" ? (place === "US" ? null : place) : null;
  const viewBox = useMemo(() => fitBox(shapes, zoomTo), [shapes, zoomTo]);

  return (
    <div className="flex min-h-screen flex-col">
      <Header active="map" dataNote={props.dataNote}>
        <form
          className="flex max-w-[520px] flex-[1_1_280px]"
          onSubmit={(e) => {
            e.preventDefault();
            if (ask.trim()) void runAsk(ask.trim());
          }}
        >
          <label htmlFor="ask" className="sr-only">Ask a question</label>
          <input
            id="ask"
            value={ask}
            onChange={(e) => setAsk(e.target.value)}
            placeholder="Ask a question"
            className="min-h-11 min-w-0 flex-1 rounded-[10px] border border-ea-border bg-ea-bg px-3.5 text-ea-text outline-none placeholder:text-ea-muted focus:border-ea-border-strong"
          />
        </form>
      </Header>

      <div className="flex flex-1 flex-wrap">
        <nav aria-label="Map layers" className="flex flex-none flex-col gap-1.5 border-r border-ea-border px-2.5 py-4">
          {RAIL.map((r) => {
            const available = r.key === "growth" || r.key === "jobs";
            const on = available && (answerMetricLayer !== undefined ? answerMetricLayer === r.key : layer === r.key && !showThread);
            return (
              <button
                key={r.key}
                type="button"
                disabled={!available}
                title={available ? undefined : "Coming later: no checked data for this layer yet"}
                onClick={() => {
                  if (!available) return;
                  setLayer(r.key as LayerKey);
                  if (mode !== "place") setMode("place");
                  setZoomTo(null);
                }}
                className={cn(
                  "flex min-h-14 w-[60px] flex-col items-center justify-center gap-1 rounded-[10px] border text-[11px]",
                  on ? "border-[#4cc9c0] bg-[#12332f] text-ea-teal" : "border-transparent text-ea-soft",
                  !available && "cursor-not-allowed opacity-40",
                )}
              >
                <Glyph name={r.icon} />
                {r.label}
                {!available && <span className="text-[9px] text-ea-muted">later</span>}
              </button>
            );
          })}
        </nav>

        <main className="flex min-w-0 flex-[999_1_560px] flex-col gap-3 px-5 pt-4 pb-5">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <h1 className="font-display text-lg font-bold">{title}</h1>
            <div className="flex items-center gap-1.5 text-xs text-ea-muted">
              <span>{legend[0]}</span>
              {legend[2].map((c) => (
                <span key={c} className="h-2.5 w-[18px]" style={{ background: c, outline: c === legend[2][0] ? "1px solid var(--ea-border)" : undefined }} />
              ))}
              <span>{legend[1]}</span>
            </div>
          </div>
          <div className="relative w-full" style={{ aspectRatio: "975 / 610" }}>
            <UsMap
              shapes={shapes}
              fills={fills}
              selected={selected}
              highlighted={highlighted}
              ranks={ranks}
              hotspots={mode === "place" ? hotspots : []}
              viewBox={viewBox}
              onSelect={(code) => {
                setPlace(code);
                if (mode !== "thread") setMode("place");
                setZoomTo(null);
              }}
              label={`${title}. Click a state to see its numbers.`}
            />
            {zoomTo && (
              <button type="button" onClick={() => setZoomTo(null)} className="absolute top-2 right-2 rounded-lg border border-ea-border bg-ea-panel px-3 py-1.5 text-xs">
                Show all states
              </button>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-ea-border bg-ea-panel px-4 py-2.5 text-[13px] text-ea-soft">
            <span>{showThread ? "A model of how industries buy from each other, not a forecast." : answerMetric ? WHY[answerMetric] : L.why}</span>
            <span className="ml-auto">
              {showThread && activeThread ? (
                <SourceNote source={activeThread.source} prefix="Input-output links ·" />
              ) : answerMetric && ans?.result ? (
                <SourceNote source={ans.result.source} />
              ) : (
                <SourceNote source={L.source} />
              )}
            </span>
          </div>
        </main>

        <aside className="flex min-w-0 flex-[1_1_340px] flex-col gap-4 border-l border-ea-border bg-ea-panel p-5" aria-live="polite">
          {mode === "place" && (
            <PlacePanel
              p={places[place]}
              onAsk={() => void runAsk(`How is ${places[place].name}'s economy doing?`)}
              onThread={() => setMode("thread")}
              onCompare={place === "US" ? null : () => void runCompare()}
            />
          )}
          {mode === "thread" && threadResult && (
            <ThreadPanel
              industry={threadIndustry}
              change={threadChange}
              r={threadResult}
              onIndustry={setThreadIndustry}
              onChange={setThreadChange}
              onAskWhy={() => void runAsk(`Why would ${threadResult.industryName.toLowerCase()} making ${Math.abs(threadChange)}% ${threadChange < 0 ? "less" : "more"} affect ${threadResult.ripple[0].name.toLowerCase()}?`)}
              backLabel={`Back to ${place === "US" ? "the US" : places[place].name}`}
              onBack={() => setMode("place")}
            />
          )}
          {mode === "answer" && answer && (
            <AnswerPanel
              a={answer}
              onFollowUp={(q) => void runAsk(q)}
              onOpenThread={answer.result?.kind === "thread" ? () => setMode("thread") : null}
              backLabel={`Back to ${place === "US" ? "the US" : places[place].name}`}
              onBack={() => {
                setMode("place");
                setZoomTo(null);
              }}
            />
          )}
          {mode === "loading" && (
            <div className="flex flex-col gap-3">
              <div className="kick text-ea-teal">Guide</div>
              <div className="text-ea-soft">{ask}</div>
              <div className="h-6 w-3/4 animate-pulse rounded bg-ea-border" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-ea-border" />
            </div>
          )}
          {mode === "message" && message && (
            <div className="flex flex-1 flex-col gap-3">
              <div className="kick text-ea-warm">Guide</div>
              <div className="font-display text-xl font-bold">{message.title}</div>
              <div className="text-ea-soft">{message.body}</div>
              <button type="button" onClick={() => setMode("place")} className="mt-auto min-h-11 rounded-[10px] border border-ea-border font-semibold">
                Back to {place === "US" ? "the US" : places[place].name}
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function PlacePanel({ p, onAsk, onThread, onCompare }: { p: PlaceSummary; onAsk: () => void; onThread: () => void; onCompare: (() => void) | null }) {
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <div className="kick text-ea-teal">{p.kind}</div>
        <div className="font-display text-[28px] leading-[1.1] font-bold">{p.name}</div>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {p.stats.map((s) => (
          <div key={s.label} className="rounded-[10px] bg-ea-bg p-2.5" title={s.title}>
            <div className="text-[11px] text-ea-muted">{s.label}</div>
            <div className="text-xl font-semibold">{s.display}</div>
          </div>
        ))}
      </div>
      <div className="-mt-2 text-xs text-ea-muted">{p.statsSource}</div>
      <MixBlock key={p.code} r={p.mix} />
      <div className="mt-auto flex flex-col gap-2">
        <button type="button" onClick={onAsk} className="min-h-11 rounded-[10px] bg-ea-text font-semibold text-ea-bg">
          Ask the guide about {p.code === "US" ? "the US" : p.name}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onThread} className="min-h-11 rounded-[10px] border border-ea-border font-semibold hover:border-ea-border-strong">Pull a thread</button>
          <button type="button" onClick={onCompare ?? undefined} disabled={!onCompare} className="min-h-11 rounded-[10px] border border-ea-border font-semibold hover:border-ea-border-strong disabled:opacity-40">
            Compare to US
          </button>
        </div>
      </div>
    </div>
  );
}

function ThreadPanel(props: {
  industry: string;
  change: number;
  r: NonNullable<ReturnType<typeof computeThread>>;
  onIndustry: (k: string) => void;
  onChange: (v: number) => void;
  onAskWhy: () => void;
  backLabel: string;
  onBack: () => void;
}) {
  const { r, change } = props;
  const verb = / and |s$/.test(r.industryName) ? "make" : "makes";
  const sentence = change === 0 ? `${r.industryName}: no change` : `${r.industryName} ${verb} ${Math.abs(change)}% ${change < 0 ? "less" : "more"}`;
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <div className="kick text-ea-warm">Model, not a forecast</div>
        <div className="font-display text-[28px] leading-[1.1] font-bold">Pull a thread</div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-xs text-ea-muted">Pick an industry</div>
        <div className="grid grid-cols-5 gap-2">
          {SECTORS.map((s) => {
            const on = s.key === props.industry;
            const c = FAMILY_COLORS[s.family];
            return (
              <button
                key={s.key}
                type="button"
                aria-label={s.name}
                aria-pressed={on}
                title={`${s.name} · ${s.technical}`}
                onClick={() => props.onIndustry(s.key)}
                className="flex min-h-11 items-center justify-center rounded-[10px]"
                style={{ background: c.bg, color: c.fg, border: on ? `2px solid ${c.fg}` : "1px solid var(--ea-border)" }}
              >
                <Glyph name={s.icon} />
              </button>
            );
          })}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label className="font-semibold">{sentence}</label>
        <Slider
          thumbLabel={`Change in ${r.industryName.toLowerCase()} output, percent`}
          min={-30}
          max={30}
          step={1}
          value={[change]}
          onValueChange={(v) => props.onChange(Array.isArray(v) ? v[0] : v)}
          className="[&_[data-slot=slider-range]]:bg-ea-warm"
        />
        <div className="flex justify-between text-xs text-ea-muted"><span>−30%</span><span>0</span><span>+30%</span></div>
      </div>
      <div className="flex flex-col gap-2">
        <div className="text-xs text-ea-muted">Ripple through other industries (their own output)</div>
        <RippleList key={props.industry} r={r} />
      </div>
      <div className="text-[13px] text-ea-soft">{feltMostSentence(r)} <span className="text-ea-muted">Typical US pattern: state links are estimated from national tables.</span></div>
      <SourceNote source={r.source} prefix="Input-output links ·" />
      <div className="mt-auto grid grid-cols-2 gap-2">
        <button type="button" onClick={props.onAskWhy} className="min-h-11 rounded-[10px] bg-ea-warm font-semibold text-ea-bg">Ask why</button>
        <button type="button" onClick={props.onBack} className="min-h-11 rounded-[10px] border border-ea-border font-semibold">{props.backLabel}</button>
      </div>
    </div>
  );
}

function AnswerPanel({ a, onFollowUp, onOpenThread, backLabel, onBack }: { a: AnswerSpec; onFollowUp: (q: string) => void; onOpenThread: (() => void) | null; backLabel: string; onBack: () => void }) {
  const r = a.result;
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <div className={cn("kick", a.kind === "explanation" ? "text-ea-warm" : "text-ea-teal")}>
          {a.kind === "explanation" ? "Explanation, not data" : "Answer"}
        </div>
        <div className="mt-1 text-ea-soft">{a.question}</div>
      </div>
      <div className="font-display text-[22px] leading-tight font-bold">{a.headline}</div>
      {r?.kind === "ranking" && <RankingBars r={r} />}
      {r?.kind === "comparison" && <ComparisonBlock r={r} />}
      {r?.kind === "mix" && <MixBlock r={r} title={`What ${r.placeName} makes`} />}
      {r?.kind === "thread" && (
        <>
          <RippleList r={r} />
          <div className="text-[13px] text-ea-soft">{feltMostSentence(r)}</div>
        </>
      )}
      {r && r.kind !== "mix" && (
        <SourceNote source={r.source} prefix={a.author === "guide" ? "Written by the guide from" : "Built from"} />
      )}
      {a.followUps.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="text-xs text-ea-muted">Ask next</div>
          <div className="flex flex-wrap gap-2">
            {a.followUps.map((q) => (
              <button key={q} type="button" onClick={() => onFollowUp(q)} className="min-h-9 rounded-full border border-ea-border px-3.5 text-left text-ea-soft hover:border-ea-border-strong hover:text-white">
                {q}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className="mt-auto flex flex-col gap-2">
        {onOpenThread && (
          <button type="button" onClick={onOpenThread} className="min-h-11 rounded-[10px] bg-ea-warm font-semibold text-ea-bg">Change the numbers yourself</button>
        )}
        <button type="button" onClick={onBack} className="min-h-11 rounded-[10px] border border-ea-border font-semibold">{backLabel}</button>
      </div>
    </div>
  );
}

function answerPlaces(a: AnswerSpec): string[] {
  const r = a.result;
  if (!r) return [];
  if (r.kind === "ranking") return r.rows.map((x) => x.code);
  if (r.kind === "comparison") return [r.a.code, r.b.code].filter((c) => c !== "US");
  if (r.kind === "mix") return r.place === "US" ? [] : [r.place];
  return r.states.slice(0, 4).map((s) => s.code);
}

function fitBox(shapes: MapShapes, codes: string[] | null): string | undefined {
  if (!codes?.length) return undefined;
  const boxes = shapes.states.filter((s) => codes.includes(s.code)).map((s) => s.bbox);
  if (!boxes.length) return undefined;
  let [x0, y0, x1, y1] = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))];
  const pad = 40;
  x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  // keep the map's aspect ratio
  const ar = shapes.width / shapes.height;
  let w = x1 - x0, h = y1 - y0;
  if (w / h > ar) { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; } else { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; }
  return `${x0} ${y0} ${w} ${h}`;
}

function errorMessage(code: string | undefined): { title: string; body: React.ReactNode } {
  switch (code) {
    case "no_key":
      return {
        title: "The guide is switched off",
        body: (
          <>
            Asking questions needs an Anthropic API key. Add <code className="text-ea-text">ANTHROPIC_API_KEY</code> to{" "}
            <code className="text-ea-text">.env.local</code> and restart <code className="text-ea-text">pnpm dev</code>. Everything else on the map works without it.
          </>
        ),
      };
    case "bad_key":
      return { title: "The guide's key didn't work", body: "Check ANTHROPIC_API_KEY in .env.local, then restart the dev server." };
    case "rate_limited":
      return { title: "The guide is busy", body: "Too many questions at once. Try again in a minute." };
    case "no_answer":
      return { title: "The guide couldn't answer that", body: "Try asking about jobs, growth, unemployment or what a state makes." };
    default:
      return { title: "Something went wrong", body: "The guide didn't respond. Try again." };
  }
}
