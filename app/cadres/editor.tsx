import ActionForm from "../operations/form";
import PageBreadcrumb from "../page-breadcrumb";
import { saveCadre } from "./actions";
import DeleteCadreButton from "./delete-button";

type Cadre = {
  id: string;
  name: string;
  percentage: string;
  gap: string;
  active: boolean;
};

export default function CadreEditor({ cadre }: { cadre?: Cadre }) {
  const title = cadre ? "Edit Cadre" : "Create Cadre";
  return (
    <>
      <div className="page-title">
        <div>
          <h1>{title}</h1>
        </div>
        <PageBreadcrumb
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: "Cadres", href: "/cadres/manage" },
            { label: title },
          ]}
        />
      </div>
      <section className="panel op-panel">
        <ActionForm
          kind="cadre"
          label="Save Cadre"
          submit={saveCadre}
          className="op-form master-page-form"
          cancelHref="/cadres/manage"
          extraActions={cadre ? <DeleteCadreButton id={cadre.id} name={cadre.name} returnToList /> : undefined}
        >
          <input type="hidden" name="id" value={cadre?.id ?? ""} />
          <div className="form-grid">
            <label>Cadre Name *<input name="name" defaultValue={cadre?.name} maxLength={1000} required /></label>
            <label>Percentage (%) *<input name="percentage" type="number" min="0" max="100" step="0.01" defaultValue={cadre?.percentage} required /></label>
            <label>Gap (%) *<input name="gap" type="number" min="0" max="100" step="0.01" defaultValue={cadre?.gap} required /></label>
            <label>Status
              <select name="status" defaultValue={cadre?.active === false ? "inactive" : "active"}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </label>
          </div>
        </ActionForm>
      </section>
    </>
  );
}
