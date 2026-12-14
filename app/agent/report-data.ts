import { db } from "../../lib/db";

export type AgentFilters = { from?: string; to?: string; branch?: string; page?: string };

function date(value?: string) {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
    ? new Date(`${value}T00:00:00.000Z`) : undefined;
}

export function dateRange(from?: string, to?: string) {
  const start = date(from);
  const end = date(to);
  return start || end ? { ...(start ? { gte: start } : {}), ...(end ? { lte: end } : {}) } : undefined;
}

export async function agentRows(blocked: boolean | undefined, filters: AgentFilters, paginate = true) {
  const branches = await db.branch.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
  const branch = branches.some(item => item.id === filters.branch) ? filters.branch : undefined;
  const where = {
    role: "AGENT" as const,
    ...(blocked === undefined ? {} : { blocked }),
    ...(branch ? { branchId: branch } : {}),
    ...(dateRange(filters.from, filters.to) ? { agentProfile: { joinDate: dateRange(filters.from, filters.to) } } : {}),
  };
  const page = Math.max(1, Math.min(100000, Number.parseInt(filters.page || "1", 10) || 1));
  const [total, rows] = await Promise.all([
    db.staff.count({ where }),
    db.staff.findMany({
      where,
      include: {
        branch: { select: { name: true } },
        level: { select: { name: true } },
        manager: { select: { memberCode: true, level: { select: { name: true } } } },
        agentProfile: { select: { joinDate: true, instagramId: true } },
        agentDocuments: { select: { id: true, kind: true } },
      },
      orderBy: [{ createdAt: "desc" }, { name: "asc" }],
      ...(paginate ? { skip: (page - 1) * 25, take: 25 } : {}),
    }),
  ]);
  return { rows, branches, total, page, pages: Math.max(1, Math.ceil(total / 25)) };
}

export const displayDate = (value?: Date | null) => value ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC" }).format(value) : "—";
export const rupees = (value: { toString(): string } | number) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(value));
