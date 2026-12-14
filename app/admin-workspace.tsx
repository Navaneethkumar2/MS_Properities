import { currentAdmin } from "../lib/auth";
import { db } from "../lib/db";
import Workspace, { Login } from "./workspace";
import { archivedPlotIds } from "../lib/plot-archive";
import { branchDeletionReason } from "../lib/branch-deletion";
export default async function AdminWorkspace({
  searchParams,
  plotsOnly = false,
}: {
  plotsOnly?: boolean;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const admin = await currentAdmin();
  if (!admin) return <Login />;
  const archived = await archivedPlotIds();
  const route = await searchParams;
  const workspaceKey = route.venture
    ? `venture:${route.venture}`
    : route.view === "branches"
      ? "branches"
      : "portfolio";
  const expenses = await db.expense.findMany({
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  const staff = await db.staff.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      blocked: true,
      role: true,
      branchId: true,
    },
  });
  const branches = await db.branch.findMany({ orderBy: { name: "asc" } });
  const branchReasons = await Promise.all(branches.map(branch => branchDeletionReason(branch.id)));
  const ventures = await db.venture.findMany({
    orderBy: { createdAt: "desc" },
    include: { plots: { orderBy: { number: "asc" }, include: { _count: { select: { bookings: true } } } } },
  });
  return (
    <Workspace
      key={workspaceKey}
      plotsOnly={plotsOnly}
      expenses={expenses.map((e) => ({
        id: e.id,
        branchId: e.branchId,
        title: e.title,
        category: e.category,
        amount: e.amount.toString(),
        date: e.date.toISOString().slice(0, 10),
        payee: e.payee,
        status: e.status,
        paymentMethod: e.paymentMethod,
        reference: e.reference,
        notes: e.notes,
      }))}
      staff={staff}
      branches={branches.map(
        ({ id, name, code, address, city, state, postalCode, country }, index) => ({
          id,
          name,
          code,
          address,
          city,
          state,
          postalCode,
          country,
          deletionReason: branchReasons[index],
        }),
      )}
      ventures={ventures.map((v) => ({
        id: v.id,
        branchId: v.branchId,
        name: v.name,
        code: v.code,
        location: v.location,
        description: v.description,
        plots: v.plots.map((p) => ({
          id: p.id,
          ventureId: p.ventureId,
          number: p.number,
          length: p.length.toString(),
          width: p.width.toString(),
          price: p.price.toString(),
          north: p.north,
          south: p.south,
          east: p.east,
          west: p.west,
          status: p.status,
          notes: p.notes,
          hasBookingHistory: p._count.bookings > 0,
          archived: archived.has(p.id),
        })),
      }))}
    />
  );
}
