import Link from "next/link";
import { AskBar } from "@/components/AskBar";
import { Badge, Card, Glyph, Header, SourceNote, SourceText } from "@/components/bits";
import { RankingBars } from "@/components/blocks";
import { UsMap, SCALE_COOL, quantileFills } from "@/components/UsMap";
import { gdp, gdpGrowth, jobs } from "@/lib/data";
import { STATES } from "@/lib/geo";
import { todaysMoves } from "@/lib/insights";
import { mapShapes } from "@/lib/map-shapes";
import { rank_places, type RankingResult } from "@/lib/queries";
import { FAMILY_COLORS } from "@/lib/industries";

const TRY = [
  "what does texas make",
  "ohio vs michigan economy",
  "where is unemployment lowest",
  "what if factories made 10% less",
];

export default function Home() {
  const top = rank_places({ metric: "jobs_growth", top: 5 });
  const v = top.vars;
  const moves = todaysMoves();
  const shapes = mapShapes();
  const thumbFills = quantileFills(Object.fromEntries(STATES.map((s) => [s.abbr, gdpGrowth(s.abbr)])), SCALE_COOL);

  return (
    <div className="flex min-h-screen flex-col">
      <Header active="home" dataNote="Real data from BEA and BLS" />
      <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-6 py-8">
        <section className="flex flex-col items-center gap-3.5 text-center">
          <h1 className="font-display text-[40px] leading-[1.1] font-bold">Ask anything about the economy</h1>
          <AskBar placeholder="Which states are adding jobs the fastest?" />
          <div className="flex flex-wrap justify-center gap-2">
            <span className="self-center text-xs text-ea-muted">Try:</span>
            {TRY.map((t) => (
              <Link key={t} href={`/map?q=${encodeURIComponent(t)}`} className="flex min-h-9 items-center rounded-full border border-ea-border px-3.5 text-ea-soft hover:border-ea-border-strong hover:text-white">
                {t}
              </Link>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-4">
          <Card className="flex-[3_1_480px]">
            <div className="kick">Top answer today</div>
            <div className="text-[15px] text-ea-soft">Which states are adding jobs the fastest?</div>
            <div className="font-display text-2xl leading-tight font-bold">
              <span className="text-ea-teal">{v["1.name"]}</span> is adding jobs fastest
              {v["1.vs_us"] ? `, about ${v["1.vs_us"]} times the US pace` : ""}.
            </div>
            <RankingBars r={top} />
            <div className="text-[13px] text-ea-soft">
              Why it matters: more jobs usually means more paychecks being spent in that state.
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <Link href="/map?answer=jobs_growth" className="flex min-h-11 items-center rounded-[10px] bg-ea-text px-4 font-semibold text-ea-bg">
                See it on the map
              </Link>
              <Link href="/map?answer=jobs_losing" className="flex min-h-11 items-center rounded-[10px] border border-ea-border px-4 font-semibold hover:border-ea-border-strong">
                Which states are losing jobs?
              </Link>
              <span className="ml-auto text-xs text-ea-muted">
                Built from{" "}
                <a href={jobs.source.url} title={jobs.source.name} target="_blank" rel="noreferrer" className="hover:text-ea-text">BLS</a> data · {top.period}
              </span>
            </div>
          </Card>

          <section className="flex min-w-0 flex-[2_1_320px] flex-col gap-3">
            <div className="kick px-1">Today&apos;s moves</div>
            {moves.map((m) => (
              <Link key={m.tag} href={`/map?place=${m.place}`} className="flex flex-col gap-1.5 rounded-2xl border border-ea-border bg-ea-panel px-4 py-3.5 hover:border-ea-border-strong">
                <div className="flex items-center gap-2.5">
                  <Badge icon={m.icon} family={m.family} />
                  <b className="text-[15px]">{m.title}</b>
                  <span className="ml-auto text-[11px] font-semibold" style={{ color: m.tag === "STREAK" ? "var(--ea-teal)" : "var(--ea-warm)" }}>{m.tag}</span>
                </div>
                <div className="font-display text-xl font-bold">
                  {m.big} <span className="text-sm font-medium text-ea-muted">{m.bigNote}</span>
                </div>
                <div className="text-ea-soft">{m.line}</div>
                <SourceText source={m.source} />
              </Link>
            ))}
          </section>
        </div>

        <section className="grid gap-4" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(min(250px, 100%), 1fr))" }}>
          <RankCard title="Fastest-growing economies" r={rank_places({ metric: "gdp_growth", top: 3 })} color="var(--ea-teal)" href="/map?answer=gdp_growth" />
          <RankCard title="Most factory-powered" r={rank_places({ metric: "industry_share", industry: "factories", top: 3 })} color={FAMILY_COLORS.making.fg} firstSuffix=" of output" href="/map?answer=factories" />
          <RankCard title="Lowest jobless rate" r={rank_places({ metric: "unemployment", order: "lowest", top: 3 })} color={FAMILY_COLORS.services.fg} href="/map?answer=unemployment" />
          <Link href="/map" className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-ea-border bg-ea-panel hover:border-ea-border-strong">
            <div className="relative bg-ea-bg" style={{ aspectRatio: "975 / 520" }}>
              <UsMap shapes={shapes} fills={thumbFills} label="Map of US states shaded by economic growth" compact viewBox="0 20 975 520" />
            </div>
            <div className="flex items-center justify-between px-4 py-3 font-semibold">
              Explore the map
              <Glyph name="arrow" />
            </div>
          </Link>
        </section>
        <p className="text-xs text-ea-muted">
          Every number comes from the agencies directly: GDP from <SourceNote source={gdp.source} />, jobs from <SourceNote source={jobs.source} />.
        </p>
      </main>
    </div>
  );
}

function RankCard({ title, r, color, firstSuffix = "", href }: { title: string; r: RankingResult; color: string; firstSuffix?: string; href: string }) {
  return (
    <Link href={href} className="flex min-w-0 flex-col gap-3 rounded-2xl border border-ea-border bg-ea-panel p-5 hover:border-ea-border-strong">
      <div className="kick">{title}</div>
      <div className="grid items-center gap-x-2.5 gap-y-2" style={{ gridTemplateColumns: "20px minmax(0,1fr) auto" }}>
        {r.rows.map((row, i) => (
          <div key={row.code} className="contents">
            <b style={{ color: i === 0 ? color : "var(--ea-muted)" }}>{i + 1}</b>
            <span>{row.name}</span>
            <b>{row.display}{i === 0 ? firstSuffix : ""}</b>
          </div>
        ))}
      </div>
      <div className="mt-auto text-xs text-ea-muted">{r.source.agency} · {r.period}</div>
    </Link>
  );
}
