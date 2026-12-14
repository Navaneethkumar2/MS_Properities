import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import MasterDataLayout from "../../../master-data-layout";
import PageBreadcrumb from "../../../page-breadcrumb";
import PlotForm from "../../create/form";
import { archivedPlotIds } from "../../../../lib/plot-archive";

export const dynamic = "force-dynamic";

export default async function EditPlotPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const { id } = await params;
  if ((await archivedPlotIds()).has(id)) redirect(`/plots/archive/${id}`);
  const [plot, ventures] = await Promise.all([
    db.plot.findUnique({ where: { id } }),
    db.venture.findMany({ select: { id: true, name: true, pricePerSqYard: true }, orderBy: [{ position: "asc" }, { createdAt: "desc" }] }),
  ]);
  if (!plot) notFound();
  return <MasterDataLayout section="plots">
    <div className="page-title">
      <div><h1>Edit Plot</h1></div>
      <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Plots", href: "/plots" }, { label: "Edit Plot" }]} />
    </div>
    <section className="panel op-panel"><PlotForm ventures={ventures.map(venture => ({ ...venture, pricePerSqYard: venture.pricePerSqYard.toString() }))} plot={{
      id: plot.id,
      ventureId: plot.ventureId,
      number: plot.number,
      length: plot.length.toString(),
      width: plot.width.toString(),
      sizeSqYards: plot.sizeSqYards?.toString() || (Number(plot.length) * Number(plot.width) / 9).toFixed(2),
      pricePerSqYard: plot.pricePerSqYard?.toString() || ventures.find(venture => venture.id === plot.ventureId)?.pricePerSqYard.toString() || "0",
      price: plot.price.toString(),
      north: plot.north,
      south: plot.south,
      east: plot.east,
      west: plot.west,
      status: plot.status,
      notes: plot.notes,
    }} /></section>
  </MasterDataLayout>;
}
