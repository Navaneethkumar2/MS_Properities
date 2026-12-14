import { cookies } from 'next/headers';
import { randomBytes, scrypt as scryptCallback } from 'node:crypto';
import { promisify } from 'node:util';
import { digest } from './auth';
import { db } from './db';
const scrypt = promisify(scryptCallback);
export const customerCookie = 'estate_customer_session';
export async function hashCustomerPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = await scrypt(password, salt, 64) as Buffer;
  return `${salt}:${key.toString('hex')}`;
}
export async function currentCustomer() {
  const token = (await cookies()).get(customerCookie)?.value;
  if (!token) return null;
  const session = await db.customerSession.findUnique({ where: { tokenHash: digest(token) }, include: { customer: true } });
  return session && session.expiresAt > new Date() && !session.customer.blocked ? session.customer : null;
}
export async function requireCustomer() {
  const customer = await currentCustomer();
  if (!customer) throw new Error('Please sign in to your customer account.');
  return customer;
}
