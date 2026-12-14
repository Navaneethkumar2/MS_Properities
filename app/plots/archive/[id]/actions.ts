'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { currentAdmin } from '../../../../lib/auth';
import { db } from '../../../../lib/db';

export async function setPlotArchived(id: string, archive: boolean) {
  const admin = await currentAdmin();
  if (!admin) throw new Error('Super admin sign in required.');
  await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "Plot" WHERE id = ${id} FOR UPDATE`;
    const plot = await tx.plot.findUnique({ where: { id }, include: { bookings: { where: { rejected: false }, select: { id: true } } } });
    if (!plot) throw new Error('Plot no longer exists.');
    if (archive && plot.bookings.length) throw new Error('A plot with an active booking cannot be archived. Resolve the booking first.');
    const current = await tx.auditEvent.findFirst({ where: { targetId: id, action: { in: ['PLOT_ARCHIVED', 'PLOT_RESTORED'] } }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
    if ((current?.action === 'PLOT_ARCHIVED') === archive) return;
    await tx.auditEvent.create({ data: { actorKey: `admin:${admin.id}`, actorName: admin.email, actorRole: 'Super Admin', action: archive ? 'PLOT_ARCHIVED' : 'PLOT_RESTORED', targetId: id, details: `Plot ${plot.number}` } });
  });
  revalidatePath('/plots');
  revalidatePath('/admin');
  redirect('/plots');
}
