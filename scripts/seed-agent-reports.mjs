import { PrismaClient } from '../generated/client/index.js';

const url = new URL(process.env.DATABASE_URL || '');
if (url.hostname !== '127.0.0.1' || url.port !== '5433' || url.pathname !== '/smart_clan_estates') {
  throw new Error('Agent report demo data can only be seeded into the isolated local database.');
}

const db = new PrismaClient();
try {
  const agents = await db.staff.findMany({ where: { role: 'AGENT', name: { startsWith: 'test agent', mode: 'insensitive' } }, orderBy: { name: 'asc' } });
  if (agents.length < 3) throw new Error('The three existing test agents are required for demo reports.');
  const [parent, child, blocked] = agents;
  await db.staff.update({ where: { id: parent.id }, data: { blocked: false } });
  await db.staff.update({ where: { id: child.id }, data: { managerId: parent.id, blocked: false } });
  await db.staff.update({ where: { id: blocked.id }, data: { managerId: parent.id, blocked: true } });
  const entries = [
    { agentId: parent.id, kind: 'ADVANCE', receiptId: 'DEMO-ADV-001', paidDate: new Date('2026-11-14T00:00:00Z'), advanceAmount: 10000, tds: 1000, netCommission: 9000, paidAmount: 9000, paymentMethod: 'UPI' },
    { agentId: child.id, kind: 'ADVANCE', receiptId: 'DEMO-ADV-002', paidDate: new Date('2026-11-15T00:00:00Z'), advanceAmount: 5000, tds: 500, netCommission: 4500, paidAmount: 4500, paymentMethod: 'BANK_TRANSFER' },
    { agentId: parent.id, kind: 'SETTLEMENT', receiptId: 'DEMO-SET-001', paidDate: new Date('2026-11-16T00:00:00Z'), directSaleCollection: 500000, directSaleCommission: 25000, underSaleCollection: 100000, underSaleCommission: 5000, totalCommission: 30000, tds: 3000, netCommission: 27000, paidAmount: 17000, balanceAmount: 10000, fullSettlement: false, paymentMethod: 'BANK_TRANSFER' },
    { agentId: child.id, kind: 'SETTLEMENT', receiptId: 'DEMO-SET-002', paidDate: new Date('2026-11-17T00:00:00Z'), directSaleCollection: 200000, directSaleCommission: 12000, totalCommission: 12000, tds: 1200, netCommission: 10800, paidAmount: 10800, balanceAmount: 0, fullSettlement: true, paymentMethod: 'UPI' },
  ];
  for (const entry of entries) await db.agentCommissionPayment.upsert({ where: { receiptId: entry.receiptId }, update: {}, create: entry });
  console.log('Local agent demo reports ready: three linked test agents, one inactive test agent and four DEMO commission receipts.');
} finally { await db.$disconnect(); }
