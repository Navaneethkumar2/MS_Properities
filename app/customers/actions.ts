'use server';
import { revalidatePath } from 'next/cache';
import { db } from '../../lib/db';
import { requireAdmin } from '../../lib/auth';
import { hashCustomerPassword } from '../../lib/customer-auth';
import { customerContact, validatePassword, paymentDate, validatePaymentBalance } from '../../lib/customer-rules';
import { text, decimal } from '../../lib/validation';
import { paymentMethods } from '../../lib/expense-options';
import { Prisma } from '../../generated/client';
import { nextCustomerCode } from '../../lib/customer-identifiers';
import type { Result } from '../actions';
function refresh() { revalidatePath('/'); revalidatePath('/customers'); revalidatePath('/customer'); }
function failure(e: unknown): Result {
  if (e instanceof Prisma.PrismaClientKnownRequestError) {
    if (e.code === 'P2002') return { error: 'That customer email, plot booking, or payment reference already exists.' };
    if (e.code === 'P2003' || e.code === 'P2025') return { error: 'The selected record no longer exists. Refresh and try again.' };
    if (e.code === 'P2034') return { error: 'Another update occurred. Refresh and try again.' };
    return { error: 'Could not save. Please try again.' };
  }
  return { error: e instanceof Error ? e.message : 'Could not save.' };
}
export async function saveCustomer(_: Result, data: FormData): Promise<Result> {
  try {
    await requireAdmin();
    const id = text(data, 'id', true);
    const contact = customerContact(data);
    const password = data.get('password');
    const passwordHash = !id || password ? await hashCustomerPassword(validatePassword(password)) : undefined;
    await db.$transaction(async tx => {
      if (id) {
        await tx.customer.update({ where: { id }, data: { ...contact, passwordHash } });
        // Revoke sessions on contact changes and password resets.
        await tx.customerSession.deleteMany({ where: { customerId: id } });
      } else await tx.customer.create({ data: { ...contact, code: await nextCustomerCode(tx), passwordHash: passwordHash! } });
    });
    refresh(); return { ok: true };
  } catch (e) { return failure(e); }
}
export async function setCustomerBlocked(id: string, blocked: boolean): Promise<Result> {
  try {
    await requireAdmin();
    if (typeof id !== 'string' || !id || id.length > 1000 || typeof blocked !== 'boolean') throw new Error('Invalid customer request.');
    await db.$transaction(async tx => {
      await tx.customer.update({ where: { id }, data: { blocked } });
      await tx.customerSession.deleteMany({ where: { customerId: id } });
    });
    refresh(); return { ok: true };
  } catch (e) { return failure(e); }
}
export async function createBooking(_: Result, data: FormData): Promise<Result> {
  return { error: 'Use Sales & operations to submit a plot block with proof.' };
}
export async function recordPayment(_: Result, data: FormData): Promise<Result> {
  return { error: 'Use Sales & operations to submit payment proof.' };
}
