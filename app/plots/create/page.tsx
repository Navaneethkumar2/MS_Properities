import { redirect } from "next/navigation";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";
import CreatePlotForm from "./form";

export const dynamic = "force-dynamic";

export default async function CreatePlotPage({ searchParams }: { searchParams: Promise<{ venture?: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const [ventures, params] = await Promise.all([
    db.venture.findMany({ select: { id: true, name: true, pricePerSqYard: true }, orderBy: [{ position: "asc" }, { createdAt: "desc" }] }),
    searchParams,
  ]);
  if (!ventures.length) redirect("/projects/create");
  const selectedVenture = ventures.some(venture => venture.id === params.venture) ? params.venture : ventures[0].id;
  return <MasterDataLayout section="plots">
    <div className="page-title">
      <div><h1>Create Plot</h1></div>
      <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Plots", href: "/plots" }, { label: "Create Plot" }]} />
    </div>
    <section className="panel op-panel"><CreatePlotForm ventures={ventures.map(venture => ({ ...venture, pricePerSqYard: venture.pricePerSqYard.toString() }))} selectedVenture={selectedVenture} /></section>
  </MasterDataLayout>;
}
