'use server';
import { audit } from '../lib/operations-service';
import { cookies } from 'next/headers';
import { randomBytes } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { db } from '../lib/db';
import { cookieName, digest, requireAdmin, verify } from '../lib/auth';
import { text, plotData, branchData, staffData, expenseData } from '../lib/validation';
import { Prisma } from '../generated/client';
import { archivedPlotIds } from '../lib/plot-archive';
import { branchDeletionReason } from '../lib/branch-deletion';
export type Result = { error?: string; ok?: boolean };
const attempts = new Map<string, { count: number; until: number }>();
export async function login(_: Result, data: FormData): Promise<Result> {
  const email = String(data.get('email') ?? '').trim().toLowerCase();
  const password = String(data.get('password') ?? '');
  const prior = attempts.get(email);
  if (prior && prior.until > Date.now() && prior.count >= 5) return { error: 'Too many attempts. Try again in 15 minutes.' };
  if (attempts.size > 1000) for (const [key, value] of attempts) if (value.until < Date.now()) attempts.delete(key);
  const admin = await db.admin.findUnique({ where: { email } });
  if (password.length > 256 || !admin || admin.role !== 'SUPER_ADMIN' || !verify(password, admin.passwordHash)) {
    attempts.set(email, { count: prior && prior.until > Date.now() ? prior.count + 1 : 1, until: prior && prior.until > Date.now() ? prior.until : Date.now() + 900000 });
    return { error: 'Invalid username or password.' };
  }
  attempts.delete(email);
  const token = randomBytes(32).toString('hex');
  await db.session.create({ data: { tokenHash: digest(token), adminId: admin.id, expiresAt: new Date(Date.now() + 28800000) } });
  (await cookies()).set(cookieName, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 28800, path: '/' });
  (await cookies()).delete('estate_team_session'); (await cookies()).delete('estate_customer_session');
  await audit(db, { key: `admin:${admin.id}`, id: admin.id, name: admin.email, role: 'Super Admin', admin: true, manager: false, branchId: null }, 'LOGIN', admin.id);
  redirect('/admin');
}
export async function logout() {
  const account = await db.session.findUnique({ where: { tokenHash: digest((await cookies()).get(cookieName)?.value || '') }, include: { admin: true } });
  if (account) await audit(db, { key: `admin:${account.admin.id}`, id: account.admin.id, name: account.admin.email, role: 'Super Admin', admin: true, manager: false, branchId: null }, 'LOGOUT', account.admin.id);
  const store = await cookies();
  const token = store.get(cookieName)?.value;
  if (token) await db.session.deleteMany({ where: { tokenHash: digest(token) } });
  store.delete(cookieName);
  redirect('/');
}
export async function saveRecord(_: Result, data: FormData): Promise<Result> {
  try {
    await requireAdmin();
    const kind = text(data, 'kind');
    const id = text(data, 'id', true);
    if (kind === 'expense' || kind === 'staff') throw new Error('Use Operations for team accounts and proof-backed expenses.');
    if (kind === 'expense') {
      const values = expenseData(data);
      if (id) await db.expense.update({ where: { id }, data: values });
      else await db.expense.create({ data: values });
    } else if (kind === 'staff') {
      const values = staffData(data);
      if (values.role === 'BRANCH_MANAGER' && values.branchId) {
        const manager = await db.staff.findFirst({ where: { branchId: values.branchId, role: 'BRANCH_MANAGER', ...(id ? { id: { not: id } } : {}) } });
        if (manager) return { error: 'This branch already has a manager. Reassign or unassign the current manager first.' };
      }
      if (id) await db.staff.update({ where: { id }, data: values });
      else await db.staff.create({ data: values });
    } else if (kind === 'branch') {
      const values = branchData(data);
      if (id) await db.branch.update({ where: { id }, data: values });
      else await db.branch.create({ data: values });
    } else if (kind === 'venture') {
      const values = { name: text(data, 'name'), code: text(data, 'code').toUpperCase(), location: text(data, 'location'), description: text(data, 'description', true) };
      if (id) await db.venture.update({ where: { id }, data: values });
      else await db.venture.create({ data: values });
    } else if (kind === 'plot') {
      const values = plotData(data);
      if (id && (await archivedPlotIds()).has(id)) throw new Error('Restore this plot before editing it.');
      if (id) await db.$transaction(async tx => {
        await tx.$queryRaw`SELECT id FROM "Plot" WHERE id = ${id} FOR UPDATE`;
        const existing = await tx.plot.findUnique({ where: { id }, include: { bookings: { where: { rejected: false } } } });
        if (existing?.bookings.length && (values.ventureId !== existing.ventureId || values.status !== existing.status || values.price !== existing.price.toString())) throw new Error('This plot has a customer booking. Keep its venture, listed price and status. Use Operations to confirm the sale.');
        await tx.plot.update({ where: { id }, data: values });
      });
      else await db.plot.create({ data: values });
    } else throw new Error('Invalid record type.');
    revalidatePath('/');
    if (kind === 'plot' || kind === 'venture') revalidatePath('/plots');
    return { ok: true };
  } catch (error) { return { error: message(error) }; }
}
export async function deleteRecord(kind: string, id: string): Promise<Result> {
  try {
    await requireAdmin();
    if (['expense','staff'].includes(kind)) throw new Error('Financial and team history is retained. Block a user instead.');
    if (kind === 'expense') await db.expense.delete({ where: { id } });
    else if (kind === 'staff') await db.staff.delete({ where: { id } });
    else if (kind === 'branch') {
      const reason = await branchDeletionReason(id);
      if (reason) throw new Error(reason);
      await db.branch.delete({ where: { id } });
    }
    else if (kind === 'venture') await db.venture.delete({ where: { id } });
    else if (kind === 'plot') {
      const plot = await db.plot.findUnique({ where: { id }, include: { _count: { select: { bookings: true } } } });
      if (!plot) throw new Error('Plot no longer exists.');
      if (plot._count.bookings) throw new Error('This plot has booking history. Archive it instead of deleting it.');
      await db.plot.delete({ where: { id } });
    }
    else throw new Error('Invalid record type.');
    revalidatePath('/');
    if (kind === 'plot' || kind === 'venture') revalidatePath('/plots');
    return { ok: true };
  } catch (error) { return { error: message(error) }; }
}
export async function setStaffBlocked(id: string, blocked: boolean): Promise<Result> {
  try {
    await requireAdmin();
    if (typeof id !== 'string' || !id.trim() || id.length > 1000 || typeof blocked !== 'boolean') return { error: 'Invalid staff status request.' };
    await db.staff.update({ where: { id }, data: { blocked } });
    revalidatePath('/');
    return { ok: true };
  } catch (error) { return { error: message(error) }; }
}

function message(error: unknown) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002' && error.meta?.modelName === 'Staff') {
      const target = String(error.meta?.target ?? '');
      return target.includes('email') ? 'A staff member with that email already exists.' : 'This branch already has a manager. Reassign or unassign the current manager first.';
    }
    if (error.code === 'P2002') return 'That branch code, venture code or plot number already exists. Plot numbers must be unique within a venture.';
    if (error.code === 'P2003') return 'A booked plot, a branch with expenses, staff or ventures, or a venture with plots cannot be deleted. Reassign or remove its related records first. When saving, select an existing branch or venture.';
    if (error.code === 'P2025') return 'This record no longer exists. Refresh the page.';
    return 'Could not save the record. Please try again.';
  }
  return error instanceof Error ? error.message : 'Something went wrong.';
}
