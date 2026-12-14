import { toPaise } from './expense-options.ts';
export function validatePassword(value: unknown): string {
  if (typeof value !== 'string' || value.length < 12 || value.length > 128 || !value.trim()) throw new Error('Use a password of 12–128 characters.');
  return value;
}
export function paymentSummary(price: string, payments: readonly { amount: string }[]) {
  const total = toPaise(price);
  const paid = payments.reduce((sum, p) => sum + toPaise(p.amount), 0n);
  return { total, paid, balance: total - paid, status: paid === 0n ? 'Unpaid' : paid >= total ? 'Paid in full' : 'Partially paid' };
}
export function validatePaymentBalance(price: string, payments: readonly { amount: string }[], amount: string) {
  const value = toPaise(amount);
  if (value <= 0n || value > paymentSummary(price, payments).balance) throw new Error('Payment must be positive and cannot exceed the outstanding balance.');
}
export function customerContact(data: FormData) {
  const name = String(data.get('name') ?? '').trim();
  const email = String(data.get('email') ?? '').trim().toLowerCase();
  const phone = String(data.get('phone') ?? '').trim();
  if (!name || name.length > 200) throw new Error('Enter a customer name of up to 200 characters.');
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email address.');
  if (!/^[+()\d\s.-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7 || phone.replace(/\D/g, '').length > 15) throw new Error('Enter a valid phone number.');
  return { name, email, phone };
}
export function paymentDate(value: string) {
  const date = new Date(`${value}T00:00:00Z`);
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '1900-01-01' || value > today || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error('Enter a valid payment date that is not in the future.');
  return date;
}
