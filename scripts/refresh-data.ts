/**
 * Refreshes /data from the agencies directly (no FRED, no API keys).
 *
 *   pnpm data
 *
 * - BEA SQGDP (quarterly GDP by state and industry) bulk zip
 * - BEA input-output tables (industry-by-industry total requirements, 15 sectors) and the Use table
 * - BLS public API v2 without a key (state unemployment rate and nonfarm jobs)
 */
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { unzipSync, strFromU8 } from "fflate";
import ExcelJS from "exceljs";
import { STATES } from "../src/lib/geo";

const DATA_DIR = join(process.cwd(), "data");
const UA = "econ-atlas-prototype (data refresh script)";

async function download(url: string): Promise<Uint8Array> {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return new Uint8Array(await res.arrayBuffer());
}

function write(name: string, value: unknown) {
  mkdirSync(DATA_DIR, { recursive: true });
  writeFileSync(join(DATA_DIR, name), JSON.stringify(value, null, 1) + "\n");
  console.log(`wrote data/${name}`);
}

/** Minimal CSV line parser for BEA files (quoted fields, commas). */
function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (q) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') q = false;
      else cur += c;
    } else if (c === '"') q = true;
    else if (c === ",") { out.push(cur); cur = ""; }
    else cur += c;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

function lastUpdatedLine(csv: string): string {
  const m = csv.match(/Last updated: ([^-"]+?)(?:--|")/);
  return m ? m[1].trim() : "unknown";
}

function toIsoDate(text: string): string {
  const d = new Date(text);
  return isNaN(d.getTime()) ? text : d.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------- BEA state GDP

const BEA_SQGDP_URL = "https://apps.bea.gov/regional/zip/SQGDP.zip";

async function beaStateGdp() {
  const zip = unzipSync(await download(BEA_SQGDP_URL), {
    filter: (f) => /^SQGDP(2|9)__ALL_AREAS/.test(f.name),
  });
  const file = (prefix: string) => {
    const key = Object.keys(zip).find((k) => k.startsWith(prefix));
    if (!key) throw new Error(`missing ${prefix} in SQGDP.zip`);
    return strFromU8(zip[key], true);
  };
  const real = file("SQGDP9__");
  const nominal = file("SQGDP2__");
  const updated = toIsoDate(lastUpdatedLine(real));

  const rows = (csv: string) => {
    const lines = csv.split(/\r?\n/).filter((l) => /^\s*"\d{5}"/.test(l));
    const header = parseCsvLine(csv.split(/\r?\n/)[0]);
    const quarters = header.slice(8);
    return {
      quarters,
      rows: lines.map((l) => {
        const c = parseCsvLine(l);
        return {
          fips: c[0].replace(/"/g, ""),
          line: Number(c[4]),
          values: c.slice(8).map((v) => (v === "" || isNaN(Number(v)) ? null : Number(v))),
        };
      }),
    };
  };

  const r = rows(real);
  const n = rows(nominal);
  // Latest quarter with data for the US total.
  const usReal = r.rows.find((x) => x.fips === "00000" && x.line === 1)!;
  let li = usReal.values.length - 1;
  while (li >= 0 && usReal.values[li] == null) li--;
  const latestQ = r.quarters[li];
  const yearAgoQ = r.quarters[li - 4];

  const growthOf = (fips: string) => {
    const row = r.rows.find((x) => x.fips === fips && x.line === 1);
    const a = row?.values[li];
    const b = row?.values[li - 4];
    return a != null && b != null ? round(((a - b) / b) * 100, 1) : null;
  };

  const LINES = [3, 6, 10, 11, 12, 34, 35, 36, 45, 51, 56, 60, 64, 65, 69, 70, 76, 79, 82, 83];
  const mixOf = (fips: string) => {
    const total = n.rows.find((x) => x.fips === fips && x.line === 1)?.values[li];
    if (!total) return {};
    const mix: Record<string, number> = {};
    for (const line of LINES) {
      const v = n.rows.find((x) => x.fips === fips && x.line === line)?.values[li];
      if (v != null) mix[String(line)] = round((v / total) * 100, 1);
    }
    return mix;
  };
  const gdpOf = (fips: string) => n.rows.find((x) => x.fips === fips && x.line === 1)?.values[li] ?? null;

  const places: Record<string, unknown> = {
    US: { growth: growthOf("00000"), gdp: gdpOf("00000"), mix: mixOf("00000") },
  };
  for (const s of STATES) {
    places[s.abbr] = { growth: growthOf(`${s.fips}000`), gdp: gdpOf(`${s.fips}000`), mix: mixOf(`${s.fips}000`) };
  }

  write("bea-state-gdp.json", {
    source: {
      agency: "BEA",
      name: "GDP by state (SQGDP9 real GDP, SQGDP2 GDP by industry)",
      url: BEA_SQGDP_URL,
      updated,
      asOf: latestQ.replace(":", " "),
    },
    notes: {
      growth: `Real GDP, ${latestQ.replace(":", " ")} vs ${yearAgoQ.replace(":", " ")}, percent change (chained 2017 dollars).`,
      gdp: `GDP in current dollars, millions, ${latestQ.replace(":", " ")} (seasonally adjusted annual rate).`,
      mix: "Share of the state's current-dollar GDP by industry, percent. Keys are BEA SQGDP2 line codes.",
    },
    places,
  });
}

// ---------------------------------------------------------------- BLS state jobs

const BLS_URL = "https://api.bls.gov/publicAPI/v2/timeseries/data/";

type BlsPoint = { period: string; value: number; preliminary: boolean };

async function blsFetch(ids: string[], startyear: number, endyear: number) {
  const res = await fetch(BLS_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", "User-Agent": UA },
    body: JSON.stringify({ seriesid: ids, startyear: String(startyear), endyear: String(endyear) }),
  });
  const json = (await res.json()) as {
    status: string;
    message: string[];
    Results?: { series: { seriesID: string; data: { year: string; period: string; value: string; footnotes: { code?: string }[] }[] }[] };
  };
  if (json.status !== "REQUEST_SUCCEEDED") throw new Error(`BLS: ${json.status} ${json.message.join("; ")}`);
  const out: Record<string, BlsPoint[]> = {};
  for (const s of json.Results!.series) {
    out[s.seriesID] = s.data
      .filter((d) => /^M(0[1-9]|1[0-2])$/.test(d.period) && d.value !== "-")
      .map((d) => ({
        period: `${d.year}-${d.period.slice(1)}`,
        value: Number(d.value),
        preliminary: d.footnotes.some((f) => f.code === "P"),
      }))
      .sort((a, b) => a.period.localeCompare(b.period));
  }
  return out;
}

async function blsStateJobs() {
  const endyear = new Date().getFullYear();
  const startyear = endyear - 9; // keyless API allows 10 years per request
  const ids: string[] = ["LNS14000000", "CES0000000001"];
  for (const s of STATES) ids.push(`LASST${s.fips}0000000000003`, `SMS${s.fips}000000000000001`);
  const series: Record<string, BlsPoint[]> = {};
  for (let i = 0; i < ids.length; i += 25) Object.assign(series, await blsFetch(ids.slice(i, i + 25), startyear, endyear));

  const shape = (ur: string, jobs: string) => ({
    unemployment: series[ur].map((p) => [p.period, p.value] as const),
    jobs: series[jobs].map((p) => [p.period, p.value] as const),
    preliminaryFrom: series[jobs].find((p) => p.preliminary)?.period ?? null,
  });
  const places: Record<string, unknown> = { US: shape("LNS14000000", "CES0000000001") };
  for (const s of STATES) places[s.abbr] = shape(`LASST${s.fips}0000000000003`, `SMS${s.fips}000000000000001`);

  const latest = series["CES0000000001"].at(-1)!.period;
  write("bls-state-jobs.json", {
    source: {
      agency: "BLS",
      name: "Local Area Unemployment Statistics (unemployment rate) and Current Employment Statistics (nonfarm jobs), seasonally adjusted",
      url: BLS_URL,
      updated: new Date().toISOString().slice(0, 10),
      asOf: latest,
    },
    notes: {
      unemployment: "Unemployment rate, percent, monthly. US: LNS14000000; states: LASST{fips}0000000000003.",
      jobs: "Total nonfarm jobs, thousands, monthly. US: CES0000000001; states: SMS{fips}000000000000001.",
      updated: "Date this file was downloaded from the BLS API.",
    },
    places,
  });
}

// ---------------------------------------------------------------- BEA input-output

const BEA_SUP_URL = "https://apps.bea.gov/industry/iTables%20Static%20Files/AllTablesSUP.zip";
const BEA_IO_URL = "https://apps.bea.gov/industry/iTables%20Static%20Files/AllTablesIO.zip";

async function sheetRows(bytes: Uint8Array, sheetName: string) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(bytes) as unknown as ArrayBuffer);
  const ws = wb.getWorksheet(sheetName);
  if (!ws) throw new Error(`sheet ${sheetName} not found`);
  const rows: (string | number | null)[][] = [];
  ws.eachRow({ includeEmpty: true }, (row) => {
    const vals = (row.values as unknown[]).slice(1).map((v) => {
      if (v == null) return null;
      if (typeof v === "object" && v !== null && "result" in v) return (v as { result: number }).result;
      return v as string | number;
    });
    rows.push(vals);
  });
  return rows;
}

async function beaIo() {
  const sup = unzipSync(await download(BEA_SUP_URL), { filter: (f) => f.name === "IxI_TR_1997-2023_Sector.xlsx" });
  const io = unzipSync(await download(BEA_IO_URL), { filter: (f) => f.name === "IOUse_After_Redefinitions_PRO_1997-2023_Sector.xlsx" });
  const trBytes = sup["IxI_TR_1997-2023_Sector.xlsx"];
  const useBytes = io["IOUse_After_Redefinitions_PRO_1997-2023_Sector.xlsx"];
  if (!trBytes || !useBytes) throw new Error("IO files missing from BEA zips");

  // Use the latest year sheet.
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(Buffer.from(trBytes) as unknown as ArrayBuffer);
  const year = wb.worksheets.map((w) => w.name).filter((n) => /^\d{4}$/.test(n)).sort().at(-1)!;

  const tr = await sheetRows(trBytes, year);
  const headerIdx = tr.findIndex((r) => r[0] === "Code" || r.includes("Industry Description"));
  const codeRow = tr.findIndex((r) => r.filter((c) => typeof c === "string" && /^(11|21|22|23|31G|42|44RT|48TW|51|FIRE|PROF|6|7|81|G)$/.test(String(c))).length >= 15);
  const codes = tr[codeRow].slice(2).filter((c) => c != null).map(String).slice(0, 15);
  const L: number[][] = [];
  const names: string[] = [];
  for (const r of tr.slice(Math.max(codeRow, headerIdx) + 1)) {
    if (r[0] != null && codes.includes(String(r[0])) && L.length < 15) {
      names.push(String(r[1]));
      L.push(r.slice(2, 17).map((v) => Number(v)));
    }
  }
  if (L.length !== 15 || L.some((row) => row.length !== 15 || row.some((v) => !isFinite(v)))) {
    throw new Error("could not parse 15x15 total requirements table");
  }

  const use = await sheetRows(useBytes, year);
  const useCodeRow = use.findIndex((r) => r.filter((c) => codes.includes(String(c))).length >= 15);
  const useCodes = use[useCodeRow].map((c) => (c == null ? null : String(c)));
  const outRow = use.find((r) => String(r[0]).trim() === "T018" || /Total industry output/i.test(String(r[1])));
  if (!outRow) throw new Error("Total industry output row not found in Use table");
  const output = codes.map((c) => Number(outRow[useCodes.indexOf(c)]));
  if (output.some((v) => !isFinite(v))) throw new Error("bad output vector");

  write("bea-io-sector.json", {
    source: {
      agency: "BEA",
      name: "Industry-by-industry total requirements, after redefinitions, sector level (and Use table for industry output)",
      url: BEA_SUP_URL,
      updated: "2024-08-28",
      asOf: year,
    },
    notes: {
      L: "Total requirements (Leontief inverse). L[i][j] = output of industry i (row) needed per dollar of final demand for industry j (column).",
      output: `Total industry output, millions of dollars, ${year} (Use table, producers' prices: ${BEA_IO_URL}).`,
      updated: "Date of the total requirements file inside BEA's zip.",
    },
    codes,
    names,
    L,
    output,
  });
}

function round(v: number, d: number) {
  const f = 10 ** d;
  return Math.round(v * f) / f;
}

async function main() {
  const only = process.argv[2];
  if (!only || only === "gdp") await beaStateGdp();
  if (!only || only === "jobs") await blsStateJobs();
  if (!only || only === "io") await beaIo();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
