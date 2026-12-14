import { db } from '../../../../lib/db';
import { currentActor } from '../../../../lib/team-auth';

export const runtime = 'nodejs';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const actor = await currentActor();
  if (!actor?.admin) return new Response('Not found', { status: 404 });
  const { id } = await params;
  const archive = await db.paymentArchive.findUnique({ where: { id } });
  if (!archive?.proofData || !archive.proofMime) return new Response('Not found', { status: 404 });
  const name = (archive.proofName || 'payment-proof').replace(/["\\\r\n]/g, '_');
  return new Response(new Uint8Array(archive.proofData), { headers: {
    'Content-Type': archive.proofMime,
    'Content-Disposition': `inline; filename="${name}"`,
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
  } });
}
