import Link from "next/link";
import Form from "next/form";
import { redirect } from "next/navigation";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import MasterDataLayout from "../../master-data-layout";
import { dateRange, displayDate } from "../report-data";

export const dynamic = "force-dynamic";

export default async function Page({ searchParams }: { searchParams: Promise<{ agent?: string; from?: string; to?: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const filters = await searchParams;
  const agents = await db.staff.findMany({ where: { role: "AGENT" }, include: { level: { select: { name: true } }, branch: { select: { name: true } }, agentProfile: { select: { joinDate: true } } }, orderBy: { createdAt: "asc" } });
  const root = agents.find(agent => agent.memberCode.toLowerCase() === filters.agent?.trim().toLowerCase());
  const ordered: { agent: typeof agents[number]; depth: number }[] = [];
  const visited = new Set<string>();
  function walk(agent: typeof agents[number], depth: number) {
    if (visited.has(agent.id)) return;
    visited.add(agent.id);
    ordered.push({ agent, depth });
    for (const child of agents.filter(item => item.managerId === agent.id)) walk(child, depth + 1);
  }
  if (filters.agent) { if (root) walk(root, 0); }
  else for (const agent of agents.filter(item => !item.managerId || !agents.some(other => other.id === item.managerId))) walk(agent, 0);
  const range = dateRange(filters.from, filters.to);
  const rows = ordered.filter(({ agent }) => !range || (agent.agentProfile?.joinDate && (!range.gte || agent.agentProfile.joinDate >= range.gte) && (!range.lte || agent.agentProfile.joinDate <= range.lte)));
  return <MasterDataLayout section="agent-spot">
    <div className="page-title"><div><h1>Promoter Genealogy</h1></div></div>
    <section className="panel op-panel">
      <Form className="report-filters" action="/agent/agentgenealogy"><label>Agent ID<input name="agent" defaultValue={filters.agent || ""} placeholder="Agent code" /></label><label>From Date<input name="from" type="date" defaultValue={filters.from || ""} /></label><label>To Date<input name="to" type="date" defaultValue={filters.to || ""} /></label><div className="report-filter-actions"><button>Get Dates</button><Link className="button-link secondary" href="/agent/agentgenealogy">Clear</Link></div></Form>
      {filters.agent && !root && <p className="error">No agent found with that code.</p>}
      <div className="table-scroll"><table><thead><tr><th>Agent Code</th><th>Name / Introducer Level</th><th>Cadre</th><th>Branch</th><th>Join Date</th><th>Status</th></tr></thead><tbody>{rows.map(({ agent, depth }) => <tr key={agent.id}><td><Link href={`/agent/view?id=${encodeURIComponent(agent.memberCode)}`}>{agent.memberCode}</Link></td><td style={{ paddingLeft: `${12 + depth * 22}px` }}>{depth > 0 ? "↳ " : ""}{agent.name}<small>Level {depth + 1}</small></td><td>{agent.level?.name || "Agent"}</td><td>{agent.branch?.name || "—"}</td><td>{displayDate(agent.agentProfile?.joinDate)}</td><td><span className={`badge ${agent.blocked ? "blocked" : "available"}`}>{agent.blocked ? "Inactive" : "Active"}</span></td></tr>)}</tbody></table></div>
      {!rows.length && !filters.agent && <p className="empty">No agents match these dates.</p>}
    </section>
  </MasterDataLayout>;
}
