/**
 * The typed answer spec. The guide returns a plan (query + headline template); the app runs the checked query,
 * fills the headline's placeholders from the result, and renders blocks from fixed components.
 */
import { z } from "zod";
import { METRIC_KEYS, QueryError, compare, industry_mix, pull_thread, rank_places, type QueryResult } from "./queries";
import { SECTORS } from "./industries";
import { resolvePlace } from "./geo";

export const BLOCK_TYPES = ["ranking", "statCard", "comparison", "mapHighlight", "threadResult"] as const;
export const ACTION_TYPES = ["flyTo", "highlight", "openThread"] as const;
export const QUERY_NAMES = ["rank_places", "compare", "industry_mix", "pull_thread"] as const;
export const SECTOR_KEYS = SECTORS.map((s) => s.key) as [string, ...string[]];

/** What the model returns (structured output). Nullable instead of optional so the schema stays strict. */
export const GuidePlanSchema = z.object({
  kind: z.enum(["data", "explanation"]),
  query: z
    .object({
      name: z.enum(QUERY_NAMES),
      metric: z.enum(METRIC_KEYS).nullable(),
      industry: z.enum(SECTOR_KEYS).nullable(),
      order: z.enum(["highest", "lowest"]).nullable(),
      top: z.number().int().nullable(),
      placeA: z.string().nullable(),
      placeB: z.string().nullable(),
      place: z.string().nullable(),
      change: z.number().int().nullable(),
    })
    .nullable(),
  headline: z.string(),
  blocks: z.array(z.enum(BLOCK_TYPES)),
  actions: z.array(z.enum(ACTION_TYPES)),
  followUps: z.array(z.string()),
  explanation: z.string().nullable(),
});
export type GuidePlan = z.infer<typeof GuidePlanSchema>;

export type AnswerSpec = {
  question: string;
  kind: "data" | "explanation";
  headline: string; // filled, safe to render
  headlineFromModel: boolean;
  result: QueryResult | null;
  blocks: (typeof BLOCK_TYPES)[number][];
  actions: (typeof ACTION_TYPES)[number][];
  followUps: string[];
  explanation: string | null; // labeled "explanation, not data"
  author: "guide" | "app";
};

const PLACEHOLDER = /\{\{\s*([\w.]+)\s*\}\}/g;

/**
 * Fill {{placeholders}} from query vars. Rejects (returns null) if the template names an unknown placeholder
 * or contains any digit outside a placeholder, so the model can never put a number on screen.
 */
export function fillHeadline(template: string, vars: Record<string, string>): string | null {
  const stripped = template.replace(PLACEHOLDER, "");
  if (/\d/.test(stripped)) return null;
  let ok = true;
  const out = template.replace(PLACEHOLDER, (_, key: string) => {
    if (!(key in vars)) ok = false;
    return vars[key] ?? "";
  });
  return ok ? out.trim() : null;
}

/** Headline the app writes itself when the model's template is rejected or there is no model. */
export function defaultHeadline(r: QueryResult): string {
  switch (r.kind) {
    case "ranking": {
      const v = r.vars;
      const vs = v["1.vs_us"] ? `, about ${v["1.vs_us"]} times the US pace` : "";
      return r.order === "highest"
        ? `${v["1.name"]} leads on ${v.metric} at ${v["1.value"]}${r.metric.endsWith("growth") ? vs : ""}.`
        : `${v["1.name"]} has the lowest ${v.metric}, at ${v["1.value"]}.`;
    }
    case "comparison":
      return r.b.code === "US"
        ? `${r.a.name} is at ${r.a.display} on ${r.vars.metric}, compared with ${r.b.display} for the US.`
        : `${r.a.name} is at ${r.a.display} on ${r.vars.metric}, and ${r.b.name} is at ${r.b.display}.`;
    case "mix":
      return `In ${r.vars.place}, ${r.vars["1.name"]} is the biggest slice of the economy, about ${r.vars["1.share"]}.`;
    case "thread":
      return `If ${r.vars.industry} changed ${r.vars.change}, ${r.vars["1.name"]} would feel it most (${r.vars["1.change"]}).`;
  }
}

function place(input: string | null): string {
  const p = input ? resolvePlace(input) : null;
  if (!p) throw new QueryError(`unknown place ${input}`);
  return p;
}

export function runPlanQuery(q: NonNullable<GuidePlan["query"]>): QueryResult {
  switch (q.name) {
    case "rank_places":
      return rank_places({ metric: q.metric ?? "jobs_growth", industry: q.industry ?? undefined, order: q.order ?? undefined, top: q.top ?? 5 });
    case "compare":
      return compare({ placeA: place(q.placeA), placeB: place(q.placeB), metric: q.metric ?? "gdp_growth", industry: q.industry ?? undefined });
    case "industry_mix":
      return industry_mix({ place: place(q.place), top: 4 });
    case "pull_thread":
      return pull_thread({ industry: q.industry ?? "factories", change: q.change ?? -10 });
  }
}

const DEFAULT_BLOCKS: Record<QueryResult["kind"], AnswerSpec["blocks"]> = {
  ranking: ["ranking", "mapHighlight"],
  comparison: ["comparison", "mapHighlight"],
  mix: ["statCard"],
  thread: ["threadResult", "mapHighlight"],
};

/** Turn a model plan into a renderable answer. Numbers only ever come from the query result. */
export function planToAnswer(question: string, plan: GuidePlan): AnswerSpec {
  if (plan.kind === "data" && plan.query) {
    try {
      const result = runPlanQuery(plan.query);
      const filled = fillHeadline(plan.headline, result.vars);
      const blocks = plan.blocks.length ? plan.blocks : DEFAULT_BLOCKS[result.kind];
      return {
        question, kind: "data", result,
        headline: filled ?? defaultHeadline(result), headlineFromModel: filled != null,
        blocks, actions: plan.actions, followUps: plan.followUps.slice(0, 3), explanation: null, author: "guide",
      };
    } catch (e) {
      if (!(e instanceof QueryError)) throw e;
    }
  }
  // No checked query fits: words only, clearly labeled, and still no digits allowed.
  const text = plan.explanation ?? plan.headline;
  return {
    question, kind: "explanation", result: null,
    headline: /\d|\{\{/.test(text) || !text.trim() ? "I don't have checked data for that yet, so I can't give numbers on it." : text,
    headlineFromModel: true, blocks: [], actions: [], followUps: plan.followUps.slice(0, 3), explanation: null, author: "guide",
  };
}

/** A fixed answer built by the app from a checked query, no model involved (used on Home). */
export function appAnswer(question: string, result: QueryResult, followUps: string[] = []): AnswerSpec {
  return {
    question, kind: "data", result, headline: defaultHeadline(result), headlineFromModel: false,
    blocks: DEFAULT_BLOCKS[result.kind], actions: ["highlight"], followUps, explanation: null, author: "app",
  };
}
