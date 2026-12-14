import { db } from './db';
import type { Actor } from './operations-rules';
export type ReportFilters = { from?: string; to?: string; branch?: string; member?: string; venture?: string; status?: string };
export type LedgerRow = { id: string; date: string; type: string; description: string; branch: string; member: string; venture: string; amount: string; status: string; reference: string; reviewer: string; reviewedAt: string; proofId: string | null };
export async function ledger(actor: Actor, f: ReportFilters): Promise<LedgerRow[]> {
  for (const value of [f.from, f.to]) if (value && (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(new Date(value).getTime()))) throw new Error('Invalid date filter.');
  if (f.from && f.to && f.from > f.to) throw new Error('Start date must be before end date.');
  const date = { ...(f.from ? { gte: new Date(f.from) } : {}), ...(f.to ? { lte: new Date(f.to) } : {}) };
  const scope = actor.admin ? {} : actor.manager && actor.branchId ? { branchId: actor.branchId } : { submittedBy: actor.key };
  const filter = { ...scope, ...(actor.admin && f.branch ? { branchId: f.branch } : {}), ...(f.member && (actor.admin || actor.manager) ? { submittedBy: `staff:${f.member}` } : {}), date };
  const [payments, expenses, branches, staff, admins] = await Promise.all([
    db.payment.findMany({ where: { ...filter, ...(f.venture ? { booking: { plot: { ventureId: f.venture } } } : {}) }, include: { booking: { include: { customer: true, plot: { include: { venture: true } } } } }, orderBy: { date: 'desc' } }),
    f.venture ? [] : db.expense.findMany({ where: filter, orderBy: { date: 'desc' } }),
    db.branch.findMany(), db.staff.findMany({ select: { id: true, name: true, memberCode: true } }), db.admin.findMany({ select: { id: true, email: true } })
  ]);
  const names = new Map<string,string>([...staff.map(s => [`staff:${s.id}`, `${s.name} (${s.memberCode})`] as const), ...admins.map(a => [`admin:${a.id}`, a.email] as const)]);
  const bnames = new Map(branches.map(b => [b.id,b.name]));
  const common = (e: typeof payments[number] | typeof expenses[number]) => ({ id: e.id, date: e.date.toISOString().slice(0,10), branch: bnames.get(e.branchId || '') || 'Unassigned legacy record', member: names.get(e.submittedBy || '') || 'Legacy entry', amount: e.amount.toString(), status: e.approval, reference: 'reference' in e ? e.reference : '', reviewer: names.get(e.reviewedBy || '') || (e.approval === 'APPROVED' ? 'Legacy / direct entry' : ''), reviewedAt: e.reviewedAt?.toISOString() || '', proofId: e.proofId });
  return [...payments.map(p => ({ ...common(p), type: 'Income', description: `${p.booking.plot.number} · ${p.booking.customer.name}`, venture: p.booking.plot.venture.name })), ...expenses.map(e => ({ ...common(e), type: 'Expense', description: e.title, venture: '' }))].filter(r => !f.status || r.status === f.status).sort((a,b) => b.date.localeCompare(a.date));
}
