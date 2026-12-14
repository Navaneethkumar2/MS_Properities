import { PrismaClient } from '../generated/client/index.js';
import { randomBytes, scryptSync } from 'node:crypto';
const db = new PrismaClient();
const email = process.env.ADMIN_EMAIL?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (!email || !password || password.length < 6) throw new Error('Set ADMIN_EMAIL and ADMIN_PASSWORD (6+ characters) in .env.');
try {
  const salt = randomBytes(16).toString('hex');
  await db.admin.upsert({ where: { email }, update: {}, create: { email, passwordHash: `${salt}:${scryptSync(password, salt, 64).toString('hex')}` } });
  if (process.argv.includes('--demo')) {
    for (const [code, name, location] of [['GM-01','Green Meadows','Shankarpally, Hyderabad'],['PV-02','Palm Vista','Maheshwaram, Hyderabad'],['SH-03','Sunrise Hills','Yadagirigutta, Hyderabad']]) {
      const venture = await db.venture.upsert({ where: { code }, update: {}, create: { code, name, location, description: 'Sample venture for local demonstration. Replace with your actual project details.' } });
      for (let i = 1; i <= 4; i++) await db.plot.upsert({ where: { ventureId_number: { ventureId: venture.id, number: `A-10${i}` } }, update: {}, create: { ventureId: venture.id, number: `A-10${i}`, length: 60, width: 30 + (i % 2) * 6, price: 3200000 + i * 250000, north: '40 ft road', south: `Plot B-10${i}`, east: i === 4 ? 'Park' : `Plot A-10${i+1}`, west: i === 1 ? '30 ft road' : `Plot A-10${i-1}`, status: i === 3 ? 'BOOKED' : i === 4 ? 'SOLD' : i === 2 ? 'BLOCKED' : 'AVAILABLE' } });
    }
  }
  console.log('Super admin ready. Demo data is added only with --demo. Existing records are unchanged.');
} finally { await db.$disconnect(); }
