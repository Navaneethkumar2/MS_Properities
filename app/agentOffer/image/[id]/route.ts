import { currentAdmin } from "../../../../lib/auth";
import { db } from "../../../../lib/db";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) return new Response("Sign in required", { status: 401 });
  const { id } = await params;
  const offer = await db.agentOffer.findUnique({ where: { id }, select: { image: true, imageMime: true } });
  if (!offer?.image || !offer.imageMime) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(offer.image), {
    headers: {
      "Content-Type": offer.imageMime,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
