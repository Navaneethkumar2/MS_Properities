import type { Prisma } from '../generated/client';

type Tx = Prisma.TransactionClient;

function nextCode(codes: string[], prefix: string, first: number, width: number) {
  const pattern = new RegExp(`^${prefix}(\\d+)$`, 'i');
  const highest = codes.reduce((current, code) => {
    const match = pattern.exec(code);
    return match ? Math.max(current, Number(match[1])) : current;
  }, first - 1);
  if (!Number.isSafeInteger(highest) || highest >= 999999999) {
    throw new Error(`${prefix} identifier sequence is full.`);
  }
  return `${prefix}${String(highest + 1).padStart(width, '0')}`;
}

export async function nextCustomerCode(tx: Tx) {
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('ms-properties-customer-code'))::text AS locked`;
  const customers = await tx.customer.findMany({
    where: { code: { startsWith: 'MSC', mode: 'insensitive' } },
    select: { code: true },
  });
  return nextCode(customers.map(customer => customer.code), 'MSC', 100, 3);
}

export async function nextCustomerReceiptId(tx: Tx) {
  await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('ms-properties-customer-receipt'))::text AS locked`;
  const receipts = await tx.payment.findMany({
    where: { id: { startsWith: 'MSCR', mode: 'insensitive' } },
    select: { id: true },
  });
  return nextCode(receipts.map(receipt => receipt.id), 'MSCR', 1, 3);
}
