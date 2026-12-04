import { connection } from "next/server";
import { getStream } from "@/lib/streams";
import { buildState } from "@/lib/replay";

export async function GET(_req: Request, ctx: RouteContext<"/api/streams/[id]/state">) {
  await connection(); // always computed at request time: the replay clock moves
  const { id } = await ctx.params;
  return Response.json(buildState(getStream(id)), { headers: { "Cache-Control": "no-store" } });
}
