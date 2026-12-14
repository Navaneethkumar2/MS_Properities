import { currentAdmin } from "../../lib/auth";
import { db } from "../../lib/db";
import Link from "next/link";
import ProjectManagement from "./management";
import ReferenceProjects from "../reference-projects";
import PublicHeader from "../public-header";
import PublicFooter from "../public-footer";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const admin = await currentAdmin();
  if (!admin) return <div className="reference-public-site"><PublicHeader active="projects" /><ReferenceProjects /><PublicFooter /></div>;
  const projects = await db.venture.findMany({
    include: {
      plots: { select: { id: true } },
      assets: { select: { id: true, kind: true } },
    },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  });
  return (
    <>
      <div className="page-title">
        <div>
          <h1>Projects</h1>
        </div>
        <Link className="button-link" href="/projects/create">+ Add Project</Link>
      </div>
      <ProjectManagement
        projects={projects.map((project) => ({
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
          projectImageId:
            project.assets.find((asset) => asset.kind === "PROJECT_IMAGE")
              ?.id || null,
          planImageId:
            project.assets.find((asset) => asset.kind === "PLAN_IMAGE")
              ?.id || null,
          otherImageCount: project.assets.filter(
            (asset) => asset.kind === "OTHER_IMAGE",
          ).length,
        }))}
      />
    </>
  );
}
