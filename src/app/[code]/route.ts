import { db } from "@/lib/db";
import { validCode } from "@/lib/code";

export async function GET(_: Request, context: RouteContext<"/[code]">) {
  const { code } = await context.params;
  const headers = { "Cache-Control": "no-store" };
  if (validCode(code)) {
    const [link] = await db.link.updateManyAndReturn({
      where: { code },
      data: { clicks: { increment: 1 } },
      select: { url: true },
    });
    if (link) return new Response(null, { status: 302, headers: { ...headers, Location: link.url } });
  }
  return new Response("Short link not found.", { status: 404, headers });
}
