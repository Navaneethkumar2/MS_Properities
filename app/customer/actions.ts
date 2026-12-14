'use server';
import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { db } from '../../lib/db';
import { digest, verify } from '../../lib/auth';
import { customerCookie, hashCustomerPassword, requireCustomer } from '../../lib/customer-auth';
import { validatePassword } from '../../lib/customer-rules';
import type { Result } from '../actions';
const attempts = new Map<string, { count: number; until: number }>();
export async function customerLogin(_: Result, data: FormData): Promise<Result> {
  const email = String(data.get('email') ?? '').trim().toLowerCase();
  const password = String(data.get('password') ?? '');
  if (email.length > 254 || password.length > 128) return { error: 'Invalid email or password.' };
  for (const [key, value] of attempts) if (value.until < Date.now()) attempts.delete(key);
  const prior = attempts.get(email);
  if (prior && prior.count >= 5) return { error: 'Too many attempts. Try again in 15 minutes.' };
  const customer = await db.customer.findUnique({ where: { email } });
  // Do equivalent password work for unknown accounts to avoid disclosing registration.
  const valid = verify(password, customer?.passwordHash || `${'0'.repeat(32)}:${'0'.repeat(128)}`);
  if (!customer || customer.blocked || !valid) {
    attempts.set(email, { count: (prior?.count || 0) + 1, until: prior?.until || Date.now() + 900000 });
    return { error: 'Invalid credentials or account unavailable. Contact your branch if needed.' };
  }
  attempts.delete(email);
  const token = randomBytes(32).toString('hex');
  const sessionCreated = await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "Customer" WHERE id = ${customer.id} FOR UPDATE`;
    const latest = await tx.customer.findUnique({ where: { id: customer.id } });
    if (!latest || latest.blocked || latest.passwordHash !== customer.passwordHash) return false;
    await tx.customerSession.create({ data: { tokenHash: digest(token), customerId: customer.id, expiresAt: new Date(Date.now() + 28800000) } });
    return true;
  });
  if (!sessionCreated) return { error: 'Account access changed. Please sign in again.' };
  (await cookies()).delete('estate_admin_session');
  (await cookies()).delete('estate_team_session');
  (await cookies()).set(customerCookie, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 28800 });
  redirect('/customer');
}
export async function customerLogout() {
  const store = await cookies();
  const token = store.get(customerCookie)?.value;
  if (token) await db.customerSession.deleteMany({ where: { tokenHash: digest(token) } });
  store.delete(customerCookie);
  redirect('/customer');
}
export async function changeCustomerPassword(_: Result, data: FormData): Promise<Result> {
  try {
    const customer = await requireCustomer();
    const old = String(data.get('currentPassword') ?? '');
    if (old.length > 128 || !verify(old, customer.passwordHash || "")) return { error: 'Current password is incorrect.' };
    const password = validatePassword(data.get('newPassword'));
    if (password !== data.get('confirmPassword')) return { error: 'New passwords do not match.' };
    const passwordHash = await hashCustomerPassword(password);
    await db.$transaction([
      db.customer.update({ where: { id: customer.id }, data: { passwordHash } }),
      db.customerSession.deleteMany({ where: { customerId: customer.id } }),
    ]);
  } catch (e) { return { error: e instanceof Error ? e.message : 'Could not change password.' }; }
  (await cookies()).delete(customerCookie);
  redirect('/customer?passwordChanged=1');
}
