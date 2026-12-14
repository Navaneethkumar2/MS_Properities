"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { saveProject } from "../actions";
import type { ProjectRow } from "../management";

export default function CreateProjectForm({ project }: { project?: ProjectRow }) {
  const [state, action, pending] = useActionState(saveProject, {});
  const router = useRouter();
  useEffect(() => {
    if (state.ok) router.push("/projects");
  }, [state.ok, router]);

  return <form className="op-form project-page-form" action={action}>
    <input type="hidden" name="id" value={project?.id || ""} />
    <fieldset disabled={pending}>
      <div className="form-grid">
        <label>Project Title *<input name="name" required maxLength={200} defaultValue={project?.name} /></label>
        <label>Project Status *<select name="projectStatus" defaultValue={project?.projectStatus || "ONGOING"}><option value="ONGOING">Ongoing</option><option value="COMPLETED">Completed</option><option value="UPCOMING">Upcoming</option></select></label>
        <label>Project Location *<input name="location" required maxLength={300} defaultValue={project?.location} /></label>
      </div>
      <div className="form-grid">
        <label>Project Position *<input name="position" required type="number" min="0" step="1" defaultValue={project?.position ?? 0} /></label>
        <label>Price / Per Sq Yard *<input name="pricePerSqYard" required type="number" min="0" step="0.01" defaultValue={project?.pricePerSqYard || "0"} /></label>
        <label className="project-address-field">Project Address<textarea name="address" rows={1} maxLength={2000} defaultValue={project?.address} /></label>
      </div>
      <div className="form-grid">
        <label>Project Image {project ? "" : "*"}<input name="projectImage" type="file" accept="image/jpeg,image/png" required={!project} />{project?.projectImageId && <img className="project-thumb" src={`/project-assets/${project.projectImageId}`} alt="Current project" />}</label>
        <label>Plan Image {project ? "" : "*"}<input name="planImage" type="file" accept="image/jpeg,image/png" required={!project} />{project?.planImageId && <img className="project-thumb" src={`/project-assets/${project.planImageId}`} alt="Current plan" />}</label>
        <label>Other Images<input name="otherImages" type="file" accept="image/jpeg,image/png" multiple />{project && <small>{project.otherImageCount} existing images</small>}</label>
      </div>
      <div className="form-grid">
        <label>Survey Numbers<textarea name="surveyNumbers" defaultValue={project?.surveyNumbers.join("\n")} /><small>Enter one survey number per line.</small></label>
        <label>Video URLs<textarea name="videoUrls" defaultValue={project?.videoUrls.join("\n")} /><small>Enter one video URL per line.</small></label>
        <label>Description<textarea name="description" maxLength={2000} defaultValue={project?.description} /></label>
      </div>
    </fieldset>
    {state.error && <p className="error" role="alert">{state.error}</p>}
    <div className="page-form-actions"><Link className="button-link secondary" href="/projects">Cancel</Link><button disabled={pending}>{pending ? "Saving…" : project ? "Update Project" : "Create Project"}</button></div>
  </form>;
}
