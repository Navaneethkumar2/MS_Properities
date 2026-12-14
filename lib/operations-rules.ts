export type Actor = { key: string; id: string; name: string; role: string; admin: boolean; branchId: string | null; manager: boolean };
export function mobileKey(value: string) {
  let digits = value.replace(/[\s()+.-]/g, '');
  if (/^\d{10}$/.test(digits)) digits = '91' + digits;
  if (!/^\d{10,15}$/.test(digits)) throw new Error('Enter a valid mobile number including country code (Indian 10-digit numbers are supported).');
  return digits;
}
export function canReview(actor: Actor, entry: { submittedBy: string | null; branchId: string | null }) {
  return actor.admin || (entry.submittedBy !== actor.key && actor.manager && !!actor.branchId && actor.branchId === entry.branchId);
}
export function canAccess(actor: Actor, entry: { submittedBy: string | null; branchId: string | null }) {
  return actor.admin || entry.submittedBy === actor.key || (actor.manager && !!actor.branchId && actor.branchId === entry.branchId);
}
export function moneyValue(value: string, allowZero = false): bigint {
  if (!/^\d{1,12}(\.\d{1,2})?$/.test(value)) throw new Error('Enter a valid amount with up to two decimal places.');
  const [whole, decimal = ''] = value.split('.');
  const amount = BigInt(whole) * 100n + BigInt(decimal.padEnd(2, '0'));
  if (!allowZero && amount === 0n) throw new Error('Amount must be greater than zero.');
  return amount;
}
export function decimalValue(value: bigint) { return `${value / 100n}.${String(value % 100n).padStart(2, '0')}`; }
export function agreedPrice(listed: string, discount: string) {
  const result = moneyValue(listed) - moneyValue(discount, true);
  if (result <= 0n) throw new Error('Discount must be less than the listed price.');
  return decimalValue(result);
}
export function rejectReleasesPlot(initial: boolean) { return initial; }
