/** Runs one checked query directly, no model involved. Used by buttons like "Compare". */
import { NextResponse } from "next/server";
import { z } from "zod";
import { GuidePlanSchema, appAnswer, runPlanQuery } from "@/lib/answer";
import { QueryError } from "@/lib/queries";

const BodySchema = z.object({ question: z.string().max(300), query: GuidePlanSchema.shape.query.unwrap() });

export async function POST(req: Request) {
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    return NextResponse.json({ answer: appAnswer(parsed.data.question, runPlanQuery(parsed.data.query)) });
  } catch (e) {
    if (e instanceof QueryError) return NextResponse.json({ error: "bad_query", message: e.message }, { status: 400 });
    throw e;
  }
}
