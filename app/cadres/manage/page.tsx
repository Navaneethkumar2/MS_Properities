import Link from "next/link";
import Form from "next/form";
import { Pencil } from "lucide-react";
import { redirect } from "next/navigation";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import DeleteCadreButton from "../delete-button";

export default async function CadresPage({ searchParams }: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  if (!await currentAdmin()) redirect("/");
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 200) : "";
  const where = { name: { contains: query, mode: "insensitive" as const } };
  const total = await db.hierarchyLevel.count({ where });
  const pages = Math.max(1, Math.ceil(total / 10));
  const page = Math.max(1, Math.min(pages, Math.floor(Number(params.page)) || 1));
  const offset = (page - 1) * 10;
  const cadres = await db.hierarchyLevel.findMany({
    where, skip: offset, take: 10,
    orderBy: [{ position: "asc" }, { name: "asc" }],
  });
  const pageLink = (number: number) =>
    "/cadres/manage?" + new URLSearchParams({ q: query, page: String(number) });

  return (
    <>
      <div className="page-title">
        <div>
          <h1>Cadres</h1>
        </div>
        <Link className="button-link" href="/cadres/create">+ Add Cadre</Link>
      </div>
      <section className="panel">
        <Form className="toolbar master-list-toolbar" action="/cadres/manage">
          <div className="master-list-filters">
            <input name="q" aria-label="Search cadres" placeholder="Search cadres" defaultValue={query} />
            <button>Search</button>
            <Link className="master-reset" href="/cadres/manage" aria-label="Reset filters" title="Reset filters"><i className="fa-solid fa-rotate-right" aria-hidden="true" /></Link>
          </div>
        </Form>
        <div className="table-scroll">
          <table>
            <thead>
              <tr><th>S No</th><th>Cadre Name</th><th>Percentage (%)</th><th>Gap (%)</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {cadres.map((cadre, index) => (
                <tr key={cadre.id}>
                  <td>{offset + index + 1}</td>
                  <td>{cadre.name}</td>
                  <td>{cadre.percentage?.toString() ?? "—"}</td>
                  <td>{cadre.gap?.toString() ?? "—"}</td>
                  <td><span className={`badge ${cadre.active ? "available" : "blocked"}`}>{cadre.active ? "Active" : "Inactive"}</span></td>
                  <td><div className="row-actions"><Link href={`/cadres/edit/${cadre.id}`} aria-label={`Edit ${cadre.name}`} title="Edit"><Pencil size={15} aria-hidden="true" /></Link><DeleteCadreButton id={cadre.id} name={cadre.name} /></div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!cadres.length && <p className="empty">No matching cadres.</p>}
      </section>
      {pages > 1 && <nav className="toolbar" aria-label="Cadre pages">
        {page > 1 && <Link href={pageLink(page - 1)}>« Previous</Link>}
        <span>Page {page} of {pages}</span>
        {page < pages && <Link href={pageLink(page + 1)}>Next »</Link>}
      </nav>}
    </>
  );
}
