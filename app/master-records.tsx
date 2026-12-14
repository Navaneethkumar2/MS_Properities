import Link from "next/link";
import Form from "next/form";
import { Pencil } from "lucide-react";
import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "../lib/auth";
import { db } from "../lib/db";
import MasterDataLayout from "./master-data-layout";
import MasterRecordForm, { DeleteMasterRecord } from "./master-record-form";
import PageBreadcrumb from "./page-breadcrumb";
import type { MasterSection } from "./master-data-actions";
import { branchDeletionReason } from "../lib/branch-deletion";

const sections = {
  branches: { list: "/branches/manage", base: "/branches", title: "Branches", label: "Branch" },
  states: { list: "/states/manage", base: "/states", title: "States", label: "State" },
  offers: { list: "/agentOffer", base: "/agentOffer", title: "Manage Agent Offers", label: "Offer" },
};

type Filters = { q?: string; status?: string; page?: string };
type Row = { id: string; active: boolean; cells: React.ReactNode[]; deletionReason?: string | null };

function ResetFilters({ href }: { href: string }) {
  return <Link className="master-reset" href={href} aria-label="Reset filters" title="Reset filters">
    <i className="fa-solid fa-rotate-right" aria-hidden="true" />
  </Link>;
}

export async function MasterList({ section, searchParams }: {
  section: MasterSection; searchParams: Promise<Filters>;
}) {
  if (!await currentAdmin()) redirect("/");
  const config = sections[section];
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q.trim().slice(0, 200) : "";
  const status = params.status === "active" || params.status === "inactive" ? params.status : "";
  const contains = { contains: q, mode: "insensitive" as const };
  const limit = 10;
  const requestedPage = Math.floor(Number(params.page));
  const page = Number.isSafeInteger(requestedPage) ? Math.max(1, Math.min(100000, requestedPage)) : 1;
  const offset = (page - 1) * limit;
  const range = { skip: offset, take: limit + 1 };
  let columns: string[];
  let rows: Row[];
  if (section === "branches") {
    columns = ["Branch Name", "Branch Address", "Status"];
    const records = await db.branch.findMany({
      where: { OR: [{ name: contains }, { address: contains }] },
      orderBy: [{ name: "asc" }, { id: "asc" }], ...range,
    });
    rows = await Promise.all(records.map(async record => ({ ...record, deletionReason: await branchDeletionReason(record.id), cells: [record.name, [record.address, record.city, record.state, record.postalCode].filter(Boolean).join(", ")] })));
  } else if (section === "states") {
    columns = ["State Name", "Status"];
    const records = await db.masterState.findMany({
      where: { name: contains }, orderBy: { name: "asc" }, ...range,
    });
    rows = records.map(record => ({ ...record, cells: [record.name] }));
  } else {
    columns = ["Agent", "Worth", "Image", "Given Date", "Status"];
    const records = await db.agentOffer.findMany({
      where: {
        ...(status && { active: status === "active" }),
        agent: { OR: [{ name: contains }, { memberCode: contains }] },
      },
      select: { id: true, active: true, worth: true, imageMime: true, givenDate: true, agent: { select: { memberCode: true, name: true } } },
      orderBy: [{ givenDate: "desc" }, { id: "asc" }], ...range,
    });
    rows = records.map(record => ({
      ...record,
      cells: [
        <span key="agent"><strong>{record.agent.name}</strong><small>{record.agent.memberCode}</small></span>,
        record.worth.toFixed(2),
        record.imageMime ? <a key="image" href={`/agentOffer/image/${record.id}`}><img className="project-thumb" src={`/agentOffer/image/${record.id}`} alt="Offer image" /></a> : "—",
        record.givenDate.toISOString().slice(0, 10),
      ],
    }));
  }

  const pageLink = (number: number) => config.list + "?" + new URLSearchParams({ q, status, page: String(number) });
  return (
    <MasterDataLayout section={section}>
      <div className="page-title">
        <div>
          <h1>{config.title}</h1>
        </div>
        <Link className="button-link" href={`${config.base}/create`}>+ Add {config.label}</Link>
      </div>
      <section className="panel">
        <Form className={`toolbar master-list-toolbar ${section === "offers" ? "with-status" : ""}`} action={config.list}>
          <div className="master-list-filters">
            <input name="q" aria-label="Search records" placeholder={section === "offers" ? "Agent Name or ID" : `Search by ${config.label} Name`} defaultValue={q} />
            {section === "offers" && <select name="status" aria-label="Status" defaultValue={status}>
              <option value="">All Statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
            </select>}
            <button>Search</button>
            <ResetFilters href={config.list} />
          </div>
        </Form>
        <div className="table-scroll">
          <table>
            <thead><tr>{["S No", ...columns, "Action"].map(column => <th key={column}>{column}</th>)}</tr></thead>
            <tbody>{rows.slice(0, limit).map((row, index) => (
              <tr key={row.id}>
                <td>{offset + index + 1}</td>
                {row.cells.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}
                <td><span className={`badge ${row.active ? "available" : "blocked"}`}>{row.active ? "Active" : "Inactive"}</span></td>
                <td><div className="row-actions">
                  <Link href={`${config.base}/edit/${row.id}`} aria-label={`Edit ${config.label.toLowerCase()}`} title="Edit"><Pencil size={15} aria-hidden="true" /></Link>
                  <DeleteMasterRecord section={section} id={row.id} label={config.label} disabledReason={row.deletionReason} />
                </div></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
        {!rows.length && <p className="empty">{section === "offers" ? "No agent offers have been added yet. Use Add Offer to assign one to an agent." : "No matching records."}</p>}
      </section>
      {(page > 1 || rows.length > limit) && <nav className="toolbar" aria-label="Pages">
        {page > 1 && <Link href={pageLink(page - 1)}>« Previous</Link>}
        <span>Page {page}</span>
        {rows.length > limit && <Link href={pageLink(page + 1)}>Next »</Link>}
      </nav>}
    </MasterDataLayout>
  );
}

export async function MasterEditor({ section, id }: { section: MasterSection; id?: string }) {
  if (!await currentAdmin()) redirect("/");
  const config = sections[section];
  const branch = id && section === "branches" ? await db.branch.findUnique({ where: { id } }) : null;
  const state = id && section === "states" ? await db.masterState.findUnique({ where: { id } }) : null;
  const offer = id && section === "offers" ? await db.agentOffer.findUnique({
    where: { id }, select: { id: true, agentId: true, worth: true, givenDate: true, active: true, imageMime: true },
  }) : null;
  const record = branch ?? state ?? offer;
  if (id && !record) notFound();
  const agents = section === "offers" ? await db.staff.findMany({
    where: { role: "AGENT", blocked: false }, select: { id: true, name: true, memberCode: true }, orderBy: [{ name: "asc" }, { memberCode: "asc" }],
  }) : [];

  const pageTitle = `${id ? "Edit" : "Create"} ${section === "offers" ? "Agent Offer" : config.label}`;
  return (
    <MasterDataLayout section={section}>
      <div className="page-title">
        <div>
          <h1>{pageTitle}</h1>
        </div>
        <PageBreadcrumb
          items={[
            { label: "Dashboard", href: "/admin" },
            { label: config.title, href: config.list },
            { label: pageTitle },
          ]}
        />
      </div>
      <section className="panel op-panel">
        <MasterRecordForm section={section} className="op-form master-page-form" cancelHref={config.list} label={`Save ${config.label}`}>
          <input name="id" type="hidden" value={id ?? ""} />
          <div className="form-grid">
            {section !== "offers" && <label>{config.label} Name *
              <input name="name" required maxLength={1000} defaultValue={branch?.name ?? state?.name} />
            </label>}
            {section === "branches" && <label>Branch Address *
              <textarea name="address" rows={1} required maxLength={1000} defaultValue={branch?.address} />
            </label>}
            {section === "offers" && <>
              <label>Worth *<input name="worth" type="number" step="0.01" min="0.01" max="999999999999.99" required defaultValue={offer?.worth.toString()} /></label>
              <label>Image<input name="image" type="file" accept="image/jpeg,image/png" />{offer?.imageMime && <small><a href={`/agentOffer/image/${offer.id}`}>View current image</a></small>}</label>
              <label>Agent ID *
                <select name="agentId" required defaultValue={offer?.agentId ?? ""}>
                  <option value="">Select an agent</option>
                  {agents.map(agent => <option key={agent.id} value={agent.id}>{agent.name} ({agent.memberCode})</option>)}
                </select>
              </label>
              <label>Given Date *<input name="givenDate" type="date" required defaultValue={offer?.givenDate.toISOString().slice(0, 10)} /></label>
            </>}
            <label>Status
              <select name="status" defaultValue={record?.active === false ? "inactive" : "active"}>
                <option value="active">Active</option><option value="inactive">Inactive</option>
              </select>
            </label>
          </div>
        </MasterRecordForm>
      </section>
    </MasterDataLayout>
  );
}
