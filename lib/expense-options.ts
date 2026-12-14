export const expenseCategories = ['RENT', 'SALARIES', 'UTILITIES', 'MARKETING', 'TRAVEL', 'MAINTENANCE', 'OFFICE_SUPPLIES', 'OTHER'] as const;
export const expenseStatuses = ['PAID', 'PENDING'] as const;
export const paymentMethods = ['CASH', 'UPI', 'BANK_TRANSFER', 'CARD', 'CHEQUE', 'OTHER'] as const;
export const expenseLabel = (value: string) => value === 'UPI' ? value : value.toLowerCase().replaceAll('_', ' ').replace(/^./, c => c.toUpperCase());
// Sum integer paise to avoid floating-point rounding in financial totals.
export function toPaise(value: string): bigint {
  const [whole, fraction = ''] = value.split('.');
  return BigInt(whole) * 100n + BigInt(fraction.padEnd(2, '0'));
}
export function formatPaise(value: bigint): string {
  return `₹${new Intl.NumberFormat('en-IN').format(value / 100n)}.${(value % 100n).toString().padStart(2, '0')}`;
}
