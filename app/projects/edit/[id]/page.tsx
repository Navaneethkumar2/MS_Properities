import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import MasterDataLayout from "../../../master-data-layout";
import PageBreadcrumb from "../../../page-breadcrumb";
import ProjectForm from "../../create/form";

export const dynamic = "force-dynamic";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const { id } = await params;
  const project = await db.venture.findUnique({
    where: { id },
    include: { assets: { select: { id: true, kind: true } }, plots: { select: { id: true } } },
  });
  if (!project) notFound();
  return <MasterDataLayout section="projects">
    <div className="page-title">
      <div><h1>Edit Project</h1></div>
      <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Projects", href: "/projects" }, { label: "Edit Project" }]} />
    </div>
    <section className="panel op-panel"><ProjectForm project={{
      id: project.id,
      name: project.name,
      location: project.location,
      address: project.address,
      description: project.description,
      position: project.position,
      pricePerSqYard: project.pricePerSqYard.toString(),
      projectStatus: project.projectStatus,
      surveyNumbers: project.surveyNumbers,
      videoUrls: project.videoUrls,
      plotCount: project.plots.length,
      projectImageId: project.assets.find(asset => asset.kind === "PROJECT_IMAGE")?.id || null,
      planImageId: project.assets.find(asset => asset.kind === "PLAN_IMAGE")?.id || null,
      otherImageCount: project.assets.filter(asset => asset.kind === "OTHER_IMAGE").length,
    }} /></section>
  </MasterDataLayout>;
}
