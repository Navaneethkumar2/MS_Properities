import { db } from './db';

export async function archivedPlotIds() {
  const events = await db.auditEvent.findMany({
    where: { action: { in: ['PLOT_ARCHIVED', 'PLOT_RESTORED'] } },
    orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    select: { targetId: true, action: true },
  });
  const archived = new Set<string>();
  for (const event of events) {
    if (event.action === 'PLOT_ARCHIVED') archived.add(event.targetId);
    else archived.delete(event.targetId);
  }
  return archived;
}
