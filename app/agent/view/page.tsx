import Link from "next/link";
import Form from "next/form";
import { redirect } from "next/navigation";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";

export const dynamic = "force-dynamic";
const display = (value: unknown) => value === null || value === undefined || value === "" ? "N/A" : String(value);
const date = (value?: Date) => value ? new Intl.DateTimeFormat("en-GB", { timeZone: "UTC" }).format(value) : "N/A";

export default async function ViewAgentPage({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const code = (await searchParams).id?.trim() || "";
  const agent = code ? await db.staff.findFirst({
      where: { memberCode: { equals: code, mode: "insensitive" }, role: "AGENT" },
      include: { branch: true, level: true, manager: { include: { level: true } }, agentProfile: true, agentDocuments: { select: { id: true, kind: true, name: true } } },
    }) : null;
  const p = agent?.agentProfile;
  const document = (kind: string, empty: string) => {
    const item = agent?.agentDocuments.find(doc => doc.kind === kind);
    return item ? <Link href={`/agent/documents/${item.id}`}>View {item.name}</Link> : empty;
  };
  const rows = agent && p ? [
    ["Agent Code", agent.memberCode], ["Name", agent.name], ["Father/Guardian Name", p.guardianName], ["Branch", agent.branch?.name], ["Gender", p.gender], ["Date of Birth", date(p.dateOfBirth)],
    ["Introduced By", agent.manager ? `${agent.manager.memberCode} - ${agent.manager.name}` : "Admin"], ["Introduced Cadre", agent.manager?.level?.name], ["Join Date", date(p.joinDate)], ["Cadre Name", agent.level?.name], ["Mobile Number", agent.phone], ["Password", "********"],
    ["Address", p.address], ["City", p.city], ["Instagram ID", p.instagramId], ["PAN Card No", p.panNumber], ["Agent Photo", document("PHOTO", "No photo uploaded")], ["Agent Application", document("APPLICATION", "No application uploaded")], ["Aadhaar ID Proof", document("AADHAAR", "No Aadhaar copy uploaded")], ["PAN Card", document("PAN", "No PAN copy uploaded")],
  ] as [string, React.ReactNode][] : [];
  return <MasterDataLayout section="agent-view">
    <div className="page-title">
      <div><h1>View Agent</h1></div>
      <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Agents", href: "/agent/view" }, { label: "View Agent" }]} />
    </div>
    <Form className="agent-lookup panel op-panel" action="/agent/view"><label>Agent ID *<input name="id" required defaultValue={code} placeholder="Enter agent code" /></label><button>Submit</button></Form>
    {code && !agent && <p className="error">No agent found with ID {code}.</p>}
    {agent && !p && <p className="error">This legacy team account does not yet have a complete agent profile.</p>}
    {agent && p && <section className="panel op-panel agent-details"><div className="agent-details-heading"><h2>Agent Details</h2><Link className="button-link" href={`/agent/edit?id=${encodeURIComponent(agent.memberCode)}`}>Edit Agent</Link></div><dl>{rows.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{typeof value === "string" ? display(value) : value}</dd></div>)}</dl><h2>Bank Details</h2><dl><div><dt>Account No</dt><dd>{p.accountNumber}</dd></div><div><dt>Bank Name</dt><dd>{p.bankName}</dd></div><div><dt>IFSC Code</dt><dd>{p.ifscCode}</dd></div><div><dt>Bank Passbook</dt><dd>{document("BANK_PASSBOOK", "No passbook uploaded")}</dd></div></dl><h2>Nominee Details</h2><dl><div><dt>Nominee Name</dt><dd>{p.nomineeName}</dd></div><div><dt>Nominee Relation</dt><dd>{p.nomineeRelation}</dd></div><div><dt>Nominee Gender</dt><dd>{p.nomineeGender}</dd></div></dl><h2>Status</h2><span className={`badge ${agent.blocked ? "blocked" : "available"}`}>{agent.blocked ? "Inactive" : "Active"}</span></section>}
  </MasterDataLayout>;
}
