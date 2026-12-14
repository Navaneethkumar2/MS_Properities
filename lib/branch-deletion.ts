import { db } from './db';

export async function branchDeletionReason(id: string) {
  const [projects, staff, expenses, customers, bookings, payments, registrations] = await Promise.all([
    db.venture.count({ where: { branchId: id } }),
    db.staff.count({ where: { branchId: id } }),
    db.expense.count({ where: { branchId: id } }),
    db.customer.count({ where: { paidBranchId: id } }),
    db.booking.count({ where: { branchId: id } }),
    db.payment.count({ where: { branchId: id } }),
    db.registrationRecord.count({ where: { branchId: id } }),
  ]);
  const linked = [
    [projects, 'projects'], [staff, 'staff members'], [expenses, 'expenses'],
    [customers, 'customers'], [bookings, 'bookings'], [payments, 'payments'],
    [registrations, 'registration records'],
  ].filter(([count]) => Number(count) > 0).map(([count, label]) => `${count} ${label}`);
  return linked.length ? `This branch has ${linked.join(', ')}. Reassign eligible records or keep the branch inactive to preserve history.` : null;
}
