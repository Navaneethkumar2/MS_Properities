import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";

export const runtime = "nodejs";

export async function GET(
  _: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  if (!(await currentAdmin()))
    return new Response("Sign in required", { status: 401 });
  const { id } = await params;
  const asset = await db.projectAsset.findUnique({ where: { id } });
  if (!asset) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(asset.data), {
    headers: {
      "Content-Type": asset.mime,
      "Content-Disposition": `inline; filename="${asset.name}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}
