import { db } from "../../lib/db";
import { dateRange } from "./report-data";

export type CommissionFilters = { agent?: string; branch?: string; from?: string; to?: string; page?: string };
export type CommissionKind = "ADVANCE" | "SETTLEMENT";

export async function commissionRows(kind: CommissionKind, filters: CommissionFilters, paginate = true) {
  const branches = await db.branch.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
  const branch = branches.some(item => item.id === filters.branch) ? filters.branch : undefined;
  const code = filters.agent?.trim().slice(0, 100);
  const where = {
    kind,
    ...(dateRange(filters.from, filters.to) ? { paidDate: dateRange(filters.from, filters.to) } : {}),
    ...(branch || code ? { agent: { ...(branch ? { branchId: branch } : {}), ...(code ? { memberCode: { contains: code, mode: "insensitive" as const } } : {}) } } : {}),
  };
  const page = Math.max(1, Math.min(100000, Number.parseInt(filters.page || "1", 10) || 1));
  const [total, rows] = await Promise.all([
    db.agentCommissionPayment.count({ where }),
    db.agentCommissionPayment.findMany({ where, include: { agent: { select: { name: true, memberCode: true, level: { select: { name: true } }, branch: { select: { name: true } } } } }, orderBy: [{ paidDate: "desc" }, { receiptId: "asc" }], ...(paginate ? { skip: (page - 1) * 25, take: 25 } : {}) }),
  ]);
  return { rows, branches, total, page, pages: Math.max(1, Math.ceil(total / 25)) };
}
