import { cookies } from 'next/headers';
import { currentAdmin, digest } from './auth';
import { db } from './db';
import type { Actor } from './operations-rules';
export const teamCookie = 'estate_team_session';
export async function currentActor(): Promise<Actor | null> {
  const admin = await currentAdmin();
  if (admin) return { key: `admin:${admin.id}`, id: admin.id, name: admin.email, role: 'Super Admin', admin: true, branchId: null, manager: false };
  const token = (await cookies()).get(teamCookie)?.value;
  if (!token) return null;
  const session = await db.staffSession.findUnique({ where: { tokenHash: digest(token) }, include: { staff: { include: { level: true } } } });
  if (!session || session.expiresAt <= new Date() || session.staff.blocked) return null;
  const s = session.staff;
  return { key: `staff:${s.id}`, id: s.id, name: s.name, role: s.level?.name || s.role, admin: false, branchId: s.branchId, manager: s.role === 'BRANCH_MANAGER' };
}
export async function requireActor() { const a = await currentActor(); if (!a) throw new Error('Please sign in.'); return a; }
