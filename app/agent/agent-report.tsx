import Link from "next/link";
import Form from "next/form";
import { redirect } from "next/navigation";
import { currentAdmin } from "../../lib/auth";
import MasterDataLayout from "../master-data-layout";
import { agentRows, displayDate, type AgentFilters } from "./report-data";

const documentColumns = [["PHOTO", "Agent Photo"], ["APPLICATION", "Agent Application"], ["PAN", "PAN Card"], ["AADHAAR", "Aadhaar Card"], ["BANK_PASSBOOK", "Bank Passbook"]] as const;

export default async function AgentReport({ blocked, filters }: { blocked: boolean; filters: AgentFilters }) {
  if (!await currentAdmin()) redirect("/");
  const { rows, branches, total, page, pages } = await agentRows(blocked ? true : undefined, filters);
  const title = blocked ? "Blocked Agents Report" : "Agents Report";
  const path = blocked ? "/agent/blockedagentreports" : "/agent/agentreports";
  const query = (override: Record<string, string> = {}) => {
    const q = new URLSearchParams();
    for (const key of ["from", "to", "branch"] as const) if (filters[key]) q.set(key, filters[key]);
    for (const [key, value] of Object.entries(override)) q.set(key, value);
    return q.toString();
  };
  return <MasterDataLayout section={blocked ? "agent-blocked" : "agent-reports"}>
    <div className="page-title"><div><h1>{title}</h1></div></div>
    <section className="panel op-panel">
      <Form className="report-filters" action={path}>
        <label>From Date<input type="date" name="from" defaultValue={filters.from || ""} /></label>
        <label>To Date<input type="date" name="to" defaultValue={filters.to || ""} /></label>
        <label>Branch<select name="branch" defaultValue={filters.branch || ""}><option value="">All Branches</option>{branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
        <div className="report-filter-actions"><button>Search</button><Link className="button-link secondary" href={path}>Clear</Link>
        <Link className="button-link secondary" href={`/agent/reports/export?kind=${blocked ? "blocked" : "all"}&${query()}`}>Export to CSV</Link></div>
      </Form>
      <div className="table-scroll"><table className="agent-report-table"><thead><tr>
        { ["Agent Code", "Name", "Cadre Name", "Join Date", "Branch", "Introduced Code", "Introduced Cadre", "Mobile Number", "Instagram ID", ...documentColumns.map(([, name]) => name), "Status"].map(title => <th key={title}>{title}</th>) }
      </tr></thead><tbody>{rows.map(agent => <tr key={agent.id}>
        <td><Link href={`/agent/view?id=${encodeURIComponent(agent.memberCode)}`}>{agent.memberCode}</Link></td>
        <td>{agent.name}</td><td>{agent.level?.name || "Agent"}</td><td>{displayDate(agent.agentProfile?.joinDate)}</td><td>{agent.branch?.name || "—"}</td>
        <td>{agent.manager?.memberCode || "Admin"}</td><td>{agent.manager?.level?.name || "—"}</td><td>{agent.phone || "—"}</td><td>{agent.agentProfile?.instagramId || "—"}</td>
        {documentColumns.map(([kind]) => { const file = agent.agentDocuments.find(item => item.kind === kind); return <td key={kind}>{file ? <a href={`/agent/documents/${file.id}`} target="_blank" rel="noreferrer">View</a> : "N/A"}</td>; })}
        <td><span className={`badge ${agent.blocked ? "blocked" : "available"}`}>{agent.blocked ? "Inactive" : "Active"}</span></td>
      </tr>)}</tbody></table></div>
      {!rows.length && <p className="empty">No agents match these filters.</p>}
      {pages > 1 && <nav className="report-pages" aria-label="Report pages">{page > 1 && <Link href={`${path}?${query({ page: String(page - 1) })}`}>← Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link href={`${path}?${query({ page: String(page + 1) })}`}>Next →</Link>}</nav>}
    </section>
  </MasterDataLayout>;
}
