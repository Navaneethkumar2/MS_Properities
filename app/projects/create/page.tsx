import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";
import CreateProjectForm from "./form";

export const dynamic = "force-dynamic";

export default function CreateProjectPage() {
  return (
    <MasterDataLayout section="projects">
      <div className="page-title">
        <div>
          <h1>Create Project</h1>
        </div>
        <PageBreadcrumb
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Projects", href: "/projects" },
            { label: "Create Project" },
          ]}
        />
      </div>
      <section className="panel op-panel">
        <CreateProjectForm />
      </section>
    </MasterDataLayout>
  );
}
