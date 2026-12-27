import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { NextResponse } from "next/server";
import { z } from "zod";
import { GuidePlanSchema, planToAnswer } from "@/lib/answer";
import { STATES } from "@/lib/geo";
import { SECTORS } from "@/lib/industries";
import { METRICS, METRIC_KEYS } from "@/lib/queries";

export const runtime = "nodejs";

const MODEL = "claude-opus-5-5";

const SYSTEM = `You are the guide inside Econ Atlas, an app that makes the US economy explorable for curious people from age 10 up.
Speak plainly, at a 12-year-old's level. Be neutral on politics. Never give investment advice.

You never write numbers. You plan an answer by picking ONE checked query; the app runs it and fills your headline.

Checked queries (fill "query"; set unused fields to null):
- rank_places(metric, industry?, order?, top?): rank all states. order "highest" or "lowest"; top 3-5.
- compare(placeA, placeB, metric, industry?): two places side by side. Places are state names, two-letter codes, or "US".
- industry_mix(place): what a place's economy is made of.
- pull_thread(industry, change): a what-if. change is a whole percent from -30 to 30. It ripples through suppliers using
  national input-output tables. It is a model, not a forecast.

Metrics:
${METRIC_KEYS.map((k) => `- ${k}: ${METRICS[k].label} (${METRICS[k].period}; ${METRICS[k].source.agency})`).join("\n")}
  industry_share needs "industry".

Industries (use the key): ${SECTORS.map((s) => `${s.key} = ${s.name}`).join("; ")}.

Headline rules:
- One plain sentence, at most two. Lead with the answer.
- Use placeholders for every name and number; NEVER type a digit. Available placeholders:
  rank_places: {{1.name}} {{1.value}} {{1.vs_us}} (ratio to US, growth metrics only) {{2.name}} {{2.value}} ... {{us.value}} {{metric}} {{period}}
  compare: {{a.name}} {{a.value}} {{b.name}} {{b.value}} {{leader.name}} ("neither" on a tie) {{us.value}} {{metric}}
  industry_mix: {{place}} {{1.name}} {{1.share}} {{2.name}} {{2.share}} {{3.name}} {{3.share}}
  pull_thread: {{industry}} {{change}} {{1.name}} {{1.change}} {{2.name}} {{2.change}} {{state1.name}} {{state2.name}}
- Compare to something familiar (the US average) when it helps.

blocks: which components to show, from ranking, statCard (industry mix), comparison, mapHighlight, threadResult.
actions: flyTo (zoom to the places), highlight (outline them), openThread (open pull-a-thread).
followUps: two or three short questions the checked queries can answer.

If no checked query fits (prices, rent, housing, interest rates, "why" questions, the future), set kind "explanation",
query null, and put a short plain-words answer in "explanation" with no numbers. Say briefly that the app doesn't have
checked data on that yet. The app labels it "explanation, not data".

Places available: the 50 states, DC, and the US.`;

const BodySchema = z.object({ question: z.string().min(1).max(300), place: z.string().max(40).optional() });

export async function POST(req: Request) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: "no_key" }, { status: 503 });
  }
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  const { question, place } = parsed.data;
  const stateName = place && place !== "US" ? STATES.find((s) => s.abbr === place)?.name : undefined;

  const client = new Anthropic();
  try {
    // Server-side fallback: if the model declines, the API retries on a fallback model in the same call.
    const response = await client.beta.messages.parse({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(GuidePlanSchema) },
      system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
      messages: [
        {
          role: "user",
          content: `${stateName ? `The person is looking at ${stateName} on the map.\n` : ""}Question: ${question}`,
        },
      ],
    });
    if (response.stop_reason === "refusal" || !response.parsed_output) {
      return NextResponse.json({ error: "no_answer" }, { status: 422 });
    }
    return NextResponse.json({ answer: planToAnswer(question, response.parsed_output) });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) return NextResponse.json({ error: "bad_key" }, { status: 401 });
    if (error instanceof Anthropic.RateLimitError) return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    if (error instanceof Anthropic.APIError) return NextResponse.json({ error: "api_error", status: error.status }, { status: 502 });
    throw error;
  }
}
