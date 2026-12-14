import type { Prisma } from '../generated/client';
import { canReview, canAccess, moneyValue, agreedPrice, mobileKey, type Actor } from './operations-rules';
import { archivedPlotIds } from './plot-archive';
import { nextCustomerCode, nextCustomerReceiptId } from './customer-identifiers';
export type Tx = Prisma.TransactionClient;
export async function audit(tx: Tx, a: Actor, action: string, targetId: string, details = '') {
  await tx.auditEvent.create({ data: { actorKey: a.key, actorName: a.name, actorRole: a.role, action, targetId, details } });
}
export async function notify(tx: Tx, recipients: string[], message: string) {
  if (recipients.length) await tx.notification.createMany({ data: [...new Set(recipients)].map(recipientKey => ({ recipientKey, message })) });
}
export async function reviewers(tx: Tx, branchId: string | null) {
  const admins = await tx.admin.findMany({ where: { role: 'SUPER_ADMIN' }, select: { id: true } });
  const managers = branchId ? await tx.staff.findMany({ where: { branchId, role: 'BRANCH_MANAGER', blocked: false }, select: { id: true } }) : [];
  return [...admins.map(a => `admin:${a.id}`), ...managers.map(a => `staff:${a.id}`)];
}
export async function activeBooking(tx: Tx, a: Actor, id: string) {
  await tx.$queryRaw`SELECT id FROM "Booking" WHERE id = ${id} FOR UPDATE`;
  const b = await tx.booking.findUnique({ where: { id }, include: { payments: true, plot: true } });
  if (!b || b.rejected || !canAccess(a, { submittedBy: b.agentId ? `staff:${b.agentId}` : null, branchId: b.branchId })) throw new Error('Booking unavailable.');
  return b;
}
export async function blockPlot(tx: Tx, a: Actor, v: { plotId: string; branchId: string; name: string; phone: string; discount: string; amount: string; method: 'UPI'|'CASH'|'BANK_TRANSFER'; date: Date; reference: string; proofId: string }) {
  const branchId = a.admin ? v.branchId : a.branchId;
  if (!branchId || !await tx.branch.findUnique({ where: { id: branchId } })) throw new Error('A parent branch is required.');
  await tx.$queryRaw`SELECT id FROM "Plot" WHERE id = ${v.plotId} FOR UPDATE`;
  const plot = await tx.plot.findUnique({ where: { id: v.plotId }, include: { bookings: { where: { rejected: false } } } });
  if ((await archivedPlotIds()).has(v.plotId)) throw new Error('This plot is archived. Restore it before booking.');
  if (!plot || plot.status !== 'AVAILABLE' || plot.bookings.length) throw new Error('This plot is no longer available.');
  const price = agreedPrice(plot.price.toString(), v.discount);
  if (moneyValue(v.amount) > moneyValue(price)) throw new Error('Payment exceeds the agreed price.');
  const key = mobileKey(v.phone);
  // Serialize first-contact creation across different plots with the same mobile.
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${key}))::text AS locked`;
  let customer = await tx.customer.findUnique({ where: { mobileKey: key } });
  if (!customer) {
    const legacy = await tx.customer.findMany({ where: { mobileKey: null }, select: { id: true, phone: true } });
    const matches = legacy.filter(c => { try { return mobileKey(c.phone) === key; } catch { return false; } });
    if (matches.length > 1) throw new Error('Duplicate existing customer mobiles. Ask Super Admin to resolve them before blocking.');
    if (matches.length) customer = await tx.customer.update({ where: { id: matches[0].id }, data: { mobileKey: key } });
  }
  if (customer?.blocked) throw new Error('Customer access is blocked. Contact Super Admin.');
  if (!customer) customer = await tx.customer.create({ data: { code: await nextCustomerCode(tx), name: v.name, phone: key, mobileKey: key } });
  const booking = await tx.booking.create({ data: { plotId: plot.id, activePlotId: plot.id, customerId: customer.id, agentId: a.admin ? null : a.id, branchId, listedPrice: plot.price, discount: v.discount, agreedPrice: price } });
  const direct = a.admin;
  const payment = await tx.payment.create({ data: { id: await nextCustomerReceiptId(tx), bookingId: booking.id, branchId, amount: v.amount, method: v.method, date: v.date, reference: v.reference, approval: direct ? 'APPROVED' : 'PENDING', submittedBy: a.key, proofId: v.proofId, initial: true, reviewedBy: direct ? a.key : null, reviewedAt: direct ? new Date() : null } });
  await tx.plot.update({ where: { id: plot.id }, data: { status: 'BLOCKED' } });
  await audit(tx, a, direct ? 'PLOT_BLOCKED_APPROVED' : 'PLOT_BLOCKED', booking.id, `Plot ${plot.number}; initial payment ${payment.id}`);
  if (!direct) await notify(tx, await reviewers(tx, branchId), `${a.name} blocked plot ${plot.number}. Payment proof awaits review.`);
  return booking;
}
export async function reviewPayment(tx: Tx, a: Actor, id: string, decision: 'APPROVED'|'REJECTED', note: string) {
  const found = await tx.payment.findUnique({ where: { id } });
  if (!found) throw new Error('Payment not found.');
  // Same booking lock for review, submission and sale prevents concurrent overpayment.
  await tx.$queryRaw`SELECT id FROM "Booking" WHERE id = ${found.bookingId} FOR UPDATE`;
  const p = await tx.payment.findUnique({ where: { id }, include: { booking: { include: { plot: true, payments: true } } } });
  if (!p || p.approval !== 'PENDING' || !canReview(a, p) || p.booking.rejected) throw new Error('Payment already reviewed or you cannot approve it.');
  if (decision === 'APPROVED') {
    const approved = p.booking.payments.filter(x => x.approval === 'APPROVED').reduce((s, x) => s + moneyValue(x.amount.toString()), 0n);
    if (approved + moneyValue(p.amount.toString()) > moneyValue(p.booking.agreedPrice.toString())) throw new Error('Payment would exceed the agreed price.');
  }
  await tx.payment.update({ where: { id }, data: { approval: decision, reviewedBy: a.key, reviewedAt: new Date(), reviewNote: note } });
  if (decision === 'REJECTED' && p.initial) {
    await tx.booking.update({ where: { id: p.bookingId }, data: { rejected: true, activePlotId: null } });
    await tx.plot.update({ where: { id: p.booking.plotId }, data: { status: 'AVAILABLE' } });
  }
  await audit(tx, a, `PAYMENT_${decision}`, id, note);
  await notify(tx, [p.submittedBy || '', `customer:${p.booking.customerId}`, ...await reviewers(tx, p.branchId)].filter(Boolean), `Plot ${p.booking.plot.number}: payment ${decision.toLowerCase()}${p.initial && decision === 'REJECTED' ? '; plot released. Submit a new block with fresh proof.' : '.'}`);
}
export async function reviewExpense(tx: Tx, a: Actor, id: string, decision: 'APPROVED'|'REJECTED', note: string) {
  await tx.$queryRaw`SELECT id FROM "Expense" WHERE id = ${id} FOR UPDATE`;
  const e = await tx.expense.findUnique({ where: { id } });
  if (!e || e.approval !== 'PENDING' || !canReview(a, e)) throw new Error('Expense already reviewed or not accessible.');
  await tx.expense.update({ where: { id }, data: { approval: decision, reviewedBy: a.key, reviewedAt: new Date(), reviewNote: note } });
  await audit(tx, a, `EXPENSE_${decision}`, id, note);
  await notify(tx, e.submittedBy ? [e.submittedBy] : [], `Expense “${e.title}” ${decision.toLowerCase()}.`);
}
