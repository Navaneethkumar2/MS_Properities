'use server';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { randomBytes } from 'node:crypto';
import { db } from '../../lib/db';
import { digest, verify, cookieName } from '../../lib/auth';
import { teamCookie } from '../../lib/team-auth';
import { audit } from '../../lib/operations-service';
import { mobileKey } from '../../lib/operations-rules';
const attempts = new Map<string, { count: number; until: number }>();
export async function teamLogin(_: { error?: string }, data: FormData): Promise<{ error?: string }> {
  const identifier = String(data.get('identifier') || '').trim(); const password = String(data.get('password') || '');
  if (!identifier || identifier.length > 254 || password.length > 128) return { error: 'Invalid credentials.' };
  let phone = '';
  try { phone = mobileKey(identifier); } catch {}
  const attemptKey = identifier.toLowerCase();
  for (const [k,v] of attempts) if (v.until < Date.now()) attempts.delete(k);
  const prior = attempts.get(attemptKey); if (prior && prior.count >= 5) return { error: 'Too many attempts. Try again in 15 minutes.' };
  const s = await db.staff.findFirst({ where: { OR: [
    { email: { equals: identifier, mode: 'insensitive' } },
    { memberCode: { equals: identifier, mode: 'insensitive' } },
    ...(phone ? [{ phone }] : []),
  ] }, include: { level: true } });
  const valid = verify(password, s?.passwordHash || `${'0'.repeat(32)}:${'0'.repeat(128)}`);
  if (!s || s.blocked || !valid) { attempts.set(attemptKey, { count: (prior?.count || 0) + 1, until: prior?.until || Date.now() + 900000 }); return { error: 'Invalid credentials or account unavailable.' }; }
  const token = randomBytes(32).toString('hex');
  const ok = await db.$transaction(async tx => {
    await tx.$queryRaw`SELECT id FROM "Staff" WHERE id = ${s.id} FOR UPDATE`;
    const latest = await tx.staff.findUniqueOrThrow({ where: { id: s.id } });
    if (latest.blocked || latest.passwordHash !== s.passwordHash) return false;
    await tx.staffSession.create({ data: { tokenHash: digest(token), staffId: s.id, expiresAt: new Date(Date.now() + 28800000) } });
    await audit(tx, { key: `staff:${s.id}`, id: s.id, name: s.name, role: s.level?.name || s.role, admin: false, branchId: s.branchId, manager: s.role === 'BRANCH_MANAGER' }, 'LOGIN', s.id); return true;
  });
  if (!ok) return { error: 'Account changed. Sign in again.' };
  attempts.delete(attemptKey); const store = await cookies(); store.delete(cookieName); store.delete('estate_customer_session');
  store.set(teamCookie, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 28800 });
  redirect('/operations');
}
