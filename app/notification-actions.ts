'use server';
import { db } from '../lib/db';
import { requireActor } from '../lib/team-auth';
import { requireCustomer } from '../lib/customer-auth';
import { revalidatePath } from 'next/cache';
export async function markNotificationsRead(form: FormData) {
  const key = form.get('customer') === 'true' ? `customer:${(await requireCustomer()).id}` : (await requireActor()).key;
  await db.notification.updateMany({ where: { recipientKey: key, readAt: null }, data: { readAt: new Date() } });
  revalidatePath('/operations'); revalidatePath('/customer'); revalidatePath('/');
}
