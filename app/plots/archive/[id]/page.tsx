import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { currentAdmin } from '../../../../lib/auth';
import { db } from '../../../../lib/db';
import { archivedPlotIds } from '../../../../lib/plot-archive';
import { setPlotArchived } from './actions';

export const dynamic = 'force-dynamic';

export default async function ArchivePlotPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) redirect('/');
  const { id } = await params;
  const [plot, archived] = await Promise.all([
    db.plot.findUnique({ where: { id }, include: { venture: { select: { name: true } }, bookings: { orderBy: { bookedAt: 'desc' }, include: { payments: { select: { approval: true } } } } } }),
    archivedPlotIds(),
  ]);
  if (!plot) notFound();
  const active = plot.bookings.filter(booking => !booking.rejected);
  const isArchived = archived.has(id);
  const action = setPlotArchived.bind(null, id, !isArchived);
  return <main style={{ maxWidth: 760, margin: '48px auto', padding: 24 }}>
    <Link href="/plots">← Back to plots</Link>
    <h1>{isArchived ? 'Archived plot' : 'Archive plot'}: {plot.number}</h1>
    <p><strong>Project:</strong> {plot.venture.name} · <strong>Status:</strong> {isArchived ? 'Archived' : plot.status} · <strong>Booking records:</strong> {plot.bookings.length}</p>
    {isArchived && <p>The plot’s last inventory status was {plot.status.toLowerCase()}. Restoring it will return it to the active inventory with that status.</p>}
    <section className="panel" style={{ padding: 24, marginTop: 24 }}>
      <h2>What archiving does</h2>
      <p>Archiving removes this plot from the active plots table. It does not delete the plot, its booking records, payment history, or audit trail. You can restore it later from this page.</p>
      <p>Plots with an active booking cannot be archived. Resolve that booking through Operations first. Archived plots cannot be edited or selected for a new booking.</p>
      {plot.bookings.length > 0 && <><h3>Retained history</h3><ul>{plot.bookings.map(booking => <li key={booking.id}>{booking.rejected ? 'Rejected booking' : booking.soldAt ? 'Confirmed sale' : 'Active booking'} · {booking.payments.length} payment record(s) · {booking.bookedAt.toLocaleDateString('en-IN')}</li>)}</ul></>}
      {active.length > 0 && !isArchived && <p role="alert">This plot has {active.length} active booking(s). Archiving is unavailable until they are resolved.</p>}
      <form action={action}><button disabled={active.length > 0 && !isArchived}>{isArchived ? 'Restore plot' : 'Archive plot'}</button></form>
    </section>
  </main>;
}
