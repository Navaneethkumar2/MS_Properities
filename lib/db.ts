import { PrismaClient } from '../generated/client';
const globalDb = globalThis as unknown as { estateDb?: PrismaClient };
export const db = globalDb.estateDb ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalDb.estateDb = db;
