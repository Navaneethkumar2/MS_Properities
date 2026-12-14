import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";
import ProjectDetailDelete from "./project-detail-actions";

export const dynamic = "force-dynamic";

const statusLabel = (status: string) => status[0] + status.slice(1).toLowerCase();

export default async function ProjectDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const { id } = await params;
  const project = await db.venture.findUnique({
    where: { id },
    include: {
      assets: { select: { id: true, kind: true, name: true } },
      plots: { orderBy: { number: "asc" } },
    },
  });
  if (!project) notFound();

  const projectImage = project.assets.find(asset => asset.kind === "PROJECT_IMAGE");
  const planImage = project.assets.find(asset => asset.kind === "PLAN_IMAGE");
  const otherImages = project.assets.filter(asset => asset.kind === "OTHER_IMAGE");

  return <MasterDataLayout section="projects">
    <div className="page-title project-detail-heading">
      <div><h1>{project.name}</h1></div>
      <div className="page-title-right">
        <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Projects", href: "/projects" }, { label: project.name }]} />
        <div className="page-form-actions">
          <Link className="button-link secondary" href="/projects">Back</Link>
          <Link className="button-link" href={`/projects/edit/${project.id}`}>Edit Project</Link>
          <ProjectDetailDelete id={project.id} name={project.name} />
        </div>
      </div>
    </div>

    <section className="panel project-detail-grid">
      <div><span>Project status</span><strong className={`badge ${project.projectStatus === "COMPLETED" ? "sold" : project.projectStatus === "UPCOMING" ? "booked" : "available"}`}>{statusLabel(project.projectStatus)}</strong></div>
      <div><span>Location</span><strong>{project.location}</strong></div>
      <div><span>Position</span><strong>{project.position}</strong></div>
      <div><span>Price per sq yard</span><strong>₹{project.pricePerSqYard.toString()}</strong></div>
      <div className="project-detail-wide"><span>Address</span><strong>{project.address || "—"}</strong></div>
      <div className="project-detail-wide"><span>Survey numbers</span><strong>{project.surveyNumbers.join(", ") || "—"}</strong></div>
      <div className="project-detail-wide"><span>Description</span><strong>{project.description || "—"}</strong></div>
    </section>

    <section className="panel">
      <h2>Project media</h2>
      <div className="project-media-grid">
        {[{ title: "Project image", asset: projectImage }, { title: "Plan image", asset: planImage }].map(({ title, asset }) => <div key={title}>
          <h3>{title}</h3>
          {asset ? <a href={`/project-assets/${asset.id}`}><img src={`/project-assets/${asset.id}`} alt={`${project.name} ${title.toLowerCase()}`} /></a> : <p className="muted">No image</p>}
        </div>)}
        {otherImages.map((asset, index) => <div key={asset.id}><h3>Other image {index + 1}</h3><a href={`/project-assets/${asset.id}`}><img src={`/project-assets/${asset.id}`} alt={asset.name || `${project.name} image ${index + 1}`} /></a></div>)}
      </div>
      <div className="project-video-list"><h3>Video links</h3>{project.videoUrls.length ? project.videoUrls.map(url => <a href={url} key={url} target="_blank" rel="noreferrer">{url}</a>) : <p className="muted">No videos</p>}</div>
    </section>

    <section className="panel">
      <h2>Plots ({project.plots.length})</h2>
      <div className="table-scroll"><table><thead><tr><th>Plot</th><th>Dimensions</th><th>Boundaries</th><th>Asking price</th><th>Status</th></tr></thead><tbody>
        {project.plots.map(plot => <tr key={plot.id}><td><strong>{plot.number}</strong></td><td>{plot.length.toString()} × {plot.width.toString()} ft</td><td>N: {plot.north}<small>S: {plot.south} · E: {plot.east} · W: {plot.west}</small></td><td>₹{plot.price.toString()}</td><td><span className={`badge ${plot.status.toLowerCase()}`}>{statusLabel(plot.status)}</span></td></tr>)}
      </tbody></table></div>
      {!project.plots.length && <p className="empty">No plots have been added to this project.</p>}
    </section>
  </MasterDataLayout>;
}
