import { NextResponse } from "next/server";
import { currentAdmin } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) return new NextResponse("Unauthorized", { status: 401 });
  const document = await db.agentDocument.findUnique({ where: { id: (await params).id } });
  if (!document) return new NextResponse("Not found", { status: 404 });
  return new NextResponse(new Uint8Array(document.data), { headers: { "Content-Type": document.mime, "Content-Disposition": `inline; filename="${document.name.replace(/["\\]/g, "_")}"`, "Cache-Control": "private, no-store" } });
}
