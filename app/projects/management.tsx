"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { deleteProject } from "./actions";

export type ProjectRow = {
  id: string;
  name: string;
  location: string;
  address: string;
  description: string;
  position: number;
  pricePerSqYard: string;
  projectStatus: "ONGOING" | "COMPLETED" | "UPCOMING";
  surveyNumbers: string[];
  videoUrls: string[];
  plotCount: number;
  projectImageId: string | null;
  planImageId: string | null;
  otherImageCount: number;
};

const label = (status: ProjectRow["projectStatus"]) =>
  status[0] + status.slice(1).toLowerCase();

export default function ProjectManagement({
  projects,
}: {
  projects: ProjectRow[];
}) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("ALL");
  const [message, setMessage] = useState("");
  const [pending, start] = useTransition();
  const router = useRouter();
  const rows = useMemo(
    () =>
      projects.filter(
        (project) =>
          (status === "ALL" || project.projectStatus === status) &&
          `${project.name} ${project.location} ${project.address} ${project.surveyNumbers.join(" ")}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      ),
    [projects, query, status],
  );

  const remove = (project: ProjectRow) => {
    if (!confirm(`Delete project “${project.name}”?`)) return;
    start(async () => {
      const result = await deleteProject(project.id);
      setMessage(result.error || "Project deleted.");
      if (!result.error) router.refresh();
    });
  };

  return (
    <>

      {message && (
        <div className="notice" role="status">
          {message}
          <button onClick={() => setMessage("")} aria-label="Dismiss">
            ×
          </button>
        </div>
      )}
      <section className="panel">
        <div className="project-toolbar">
          <input
            aria-label="Search projects"
            placeholder="Search title, location, address or survey number…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
          <select
            aria-label="Filter project status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="ALL">All statuses</option>
            <option value="ONGOING">Ongoing</option>
            <option value="COMPLETED">Completed</option>
            <option value="UPCOMING">Upcoming</option>
          </select>

        </div>
        <div className="table-scroll">
          <table className="projects-table">
            <thead>
              <tr>
                <th>S No</th>
                <th>Title</th>
                <th>Project image</th>
                <th>Plan image</th>
                <th>Location / address</th>
                <th>Survey Nos</th>
                <th>Media</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((project, index) => (
                <tr
                  key={project.id}
                  className="clickable-row"
                  tabIndex={0}
                  aria-label={`View ${project.name} project details`}
                  onClick={(event) => {
                    if ((event.target as HTMLElement).closest("a, button, input, select, textarea")) return;
                    router.push(`/projects/${project.id}`);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(`/projects/${project.id}`);
                    }
                  }}
                >
                  <td>{index + 1}</td>
                  <td>
                    <strong>{project.name}</strong>
                    <small>
                      {project.plotCount} plots · position {project.position}
                    </small>
                  </td>
                  <td>
                    {project.projectImageId ? (
                      <img
                        className="project-thumb"
                        src={`/project-assets/${project.projectImageId}`}
                        alt={`${project.name} project`}
                      />
                    ) : (
                      <span className="muted">No image</span>
                    )}
                  </td>
                  <td>
                    {project.planImageId ? (
                      <img
                        className="project-thumb"
                        src={`/project-assets/${project.planImageId}`}
                        alt={`${project.name} plan`}
                      />
                    ) : (
                      <span className="muted">No image</span>
                    )}
                  </td>
                  <td>
                    {project.location}
                    <small>{project.address}</small>
                  </td>
                  <td>{project.surveyNumbers.join(", ") || "—"}</td>
                  <td>
                    {project.otherImageCount} images
                    <small>{project.videoUrls.length} videos</small>
                  </td>
                  <td>
                    <span
                      className={`badge ${project.projectStatus === "COMPLETED" ? "sold" : project.projectStatus === "UPCOMING" ? "booked" : "available"}`}
                    >
                      {label(project.projectStatus)}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <Link href={`/projects/${project.id}`} aria-label={`View ${project.name}`} title="View"><Eye size={15} aria-hidden="true" /></Link>
                      <Link href={`/projects/edit/${project.id}`} aria-label={`Edit ${project.name}`} title="Edit"><Pencil size={15} aria-hidden="true" /></Link>
                      <button
                        className="danger"
                        disabled={pending}
                        aria-label={`Delete ${project.name}`}
                        title={pending ? "Deleting…" : "Delete"}
                        onClick={() => remove(project)}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!rows.length && (
          <div className="empty">
            <h2>No matching projects</h2>
            <p>Add a project or adjust the search filters.</p>
          </div>
        )}
      </section>
    </>
  );
}

