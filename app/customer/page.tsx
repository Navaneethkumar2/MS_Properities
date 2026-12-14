import Notifications from '../notifications';
import { currentCustomer } from '../../lib/customer-auth';
import { db } from '../../lib/db';
import { customerLogout } from './actions';
import { CustomerLogin, PasswordForm } from './forms';
import BookingCard from '../booking-card';
import { formatPaise } from '../../lib/expense-options';
import { paymentSummary } from '../../lib/customer-rules';
export const dynamic = 'force-dynamic';
export default async function CustomerPage({ searchParams }: { searchParams: Promise<{ passwordChanged?: string }> }) {
  const customer = await currentCustomer();
  if (!customer) return <CustomerLogin changed={(await searchParams).passwordChanged === '1'} />;
  // Ownership comes exclusively from the validated session, never request parameters.
  const records = await db.booking.findMany({ where: { customerId: customer.id, rejected: false }, orderBy: { bookedAt: 'desc' }, include: { plot: { include: { venture: { include: { branch: true } } } }, payments: { orderBy: [{ date: 'desc' }, { createdAt: 'desc' }] } } });
  const bookings = records.map(b => ({ id: b.id, customerId: customer.id, customerName: customer.name, plotNumber: b.plot.number, ventureName: b.plot.venture.name, branchName: '', length: b.plot.length.toString(), width: b.plot.width.toString(), plotStatus: b.plot.status, agreedPrice: b.agreedPrice.toString(), bookedAt: b.bookedAt.toISOString(), payments: b.payments.map(p => ({ id: p.id, amount: p.amount.toString(), date: p.date.toISOString(), method: p.method, reference: p.reference, approval: p.approval, proofId: p.proofId })) }));
  const totals = bookings.reduce((sum, b) => { const s = paymentSummary(b.agreedPrice, b.payments.filter(p => p.approval === "APPROVED")); return { total: sum.total + s.total, paid: sum.paid + s.paid, balance: sum.balance + s.balance }; }, { total: 0n, paid: 0n, balance: 0n });
  return <div className="portal"><header><div className="portal-brand"><img className="portal-header-logo" src="/marketing/nav-logo.webp" alt="MS Properties" /><strong>MS Properties HUB · Customer portal</strong></div><Notifications customer/><form action={customerLogout}><button className="secondary">Sign out</button></form></header><main className="portal-content"><span className="eyebrow">YOUR PROPERTY JOURNEY</span><h1>Welcome, {customer.name}</h1><p>{customer.email} · {customer.phone}</p><p>Your plots and payment history. Only approved payments count toward your balance.</p><section className="stats"><article className="stat"><span>My plots</span><h2>{bookings.length}</h2></article><article className="stat"><span>Total agreed price</span><h2>{formatPaise(totals.total)}</h2></article><article className="stat"><span>Total paid</span><h2>{formatPaise(totals.paid)}</h2></article><article className="stat"><span>Outstanding balance</span><h2>{formatPaise(totals.balance)}</h2></article></section><div className="booking-grid">{bookings.map(b => <BookingCard key={b.id} booking={b} />)}</div>{!bookings.length && <div className="panel empty"><h2>No plots linked yet</h2><p>Your branch will link your bookings to this account. Contact them if a booking is missing.</p></div>}<p className="login-help">This portal shows payments recorded by your branch. Contact the branch to make a payment or report a discrepancy.</p><PasswordForm /></main></div>;
}
