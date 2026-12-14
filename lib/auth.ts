import { cookies } from 'next/headers';
import { createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import { db } from './db';
export const cookieName = 'estate_admin_session';
export const digest = (token: string) => createHash('sha256').update(token).digest('hex');
export function verify(password: string, encoded: string) {
  const [salt, hash] = encoded.split(':');
  const expected = Buffer.from(hash, 'hex');
  const actual = scryptSync(password, salt, 64);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
export async function currentAdmin() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const session = await db.session.findUnique({ where: { tokenHash: digest(token) }, include: { admin: true } });
  return session && session.expiresAt > new Date() && session.admin.role === 'SUPER_ADMIN' ? session.admin : null;
}
export async function requireAdmin() {
  if (!await currentAdmin()) throw new Error('Please sign in as super admin.');
}
