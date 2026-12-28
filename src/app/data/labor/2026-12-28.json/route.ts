import release from "../../../../../data/labor/2026-12-28.json";

export const dynamic = "force-static";

export function GET() {
  return Response.json(release);
}
