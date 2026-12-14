import Link from "next/link";
import Form from "next/form";
import { redirect } from "next/navigation";
import { currentAdmin } from "../../lib/auth";
import MasterDataLayout from "../master-data-layout";
import { commissionRows, type CommissionFilters, type CommissionKind } from "./commission-data";
import { displayDate, rupees } from "./report-data";

export default async function CommissionReport({ kind, filters }: { kind: CommissionKind; filters: CommissionFilters }) {
  if (!await currentAdmin()) redirect("/");
  const { rows, branches, total, page, pages } = await commissionRows(kind, filters);
  const advance = kind === "ADVANCE";
  const path = advance ? "/agent/advanceCommissionPayments" : "/agent/manageCommissionPayments";
  const title = advance ? "Agent Advance Commission Payments" : "Agent Commission Settlement Payment Reports";
  const query = (override: Record<string, string> = {}) => { const q = new URLSearchParams(); for (const key of ["agent", "branch", "from", "to"] as const) if (filters[key]) q.set(key, filters[key]); for (const [key, value] of Object.entries(override)) q.set(key, value); return q.toString(); };
  return <MasterDataLayout section={advance ? "agent-advance" : "agent-settlement"}>
    <div className="page-title"><div><h1>{title}</h1></div></div>
    <section className="panel op-panel"><Form className="report-filters" action={path}>
      <label>Agent Code<input name="agent" defaultValue={filters.agent || ""} placeholder="Agent code" /></label>
      <label>Branch<select name="branch" defaultValue={filters.branch || ""}><option value="">All Branches</option>{branches.map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
      <label>From Date<input name="from" type="date" defaultValue={filters.from || ""} /></label><label>To Date<input name="to" type="date" defaultValue={filters.to || ""} /></label>
      <div className="report-filter-actions"><button>Search</button><Link className="button-link secondary" href={path}>Clear</Link><Link className="button-link secondary" href={`/agent/reports/commission-export?kind=${kind}&${query()}`}>Export to CSV</Link></div>
    </Form>
    <div className="table-scroll"><table className="agent-report-table"><thead><tr>{(advance ? ["Agent Code", "Agent Name", "Cadre", "Branch", "Receipt ID", "Paid Date", "Advance Amount Paid", "TDS", "Net Commission"] : ["Agent Code", "Agent Name", "Cadre", "Branch", "Receipt ID", "Paid Date", "Direct Sale Collection", "Direct Sale Commission", "Under Sale Collection", "Under Sale Commission", "Total Commission", "TDS", "Net Commission", "Paid Amount", "Balance Amount", "Full Settlement", "Payment Method", "Cheque Number", "Bank Name", "Cheque Date"]).map(label => <th key={label}>{label}</th>)}</tr></thead><tbody>{rows.map(row => <tr key={row.id}>
      <td><Link href={`/agent/view?id=${encodeURIComponent(row.agent.memberCode)}`}>{row.agent.memberCode}</Link></td><td>{row.agent.name}</td><td>{row.agent.level?.name || "Agent"}</td><td>{row.agent.branch?.name || "—"}</td><td>{row.receiptId}</td><td>{displayDate(row.paidDate)}</td>
      {advance ? <><td>{rupees(row.advanceAmount)}</td><td>{rupees(row.tds)}</td><td>{rupees(row.netCommission)}</td></> : <><td>{rupees(row.directSaleCollection)}</td><td>{rupees(row.directSaleCommission)}</td><td>{rupees(row.underSaleCollection)}</td><td>{rupees(row.underSaleCommission)}</td><td>{rupees(row.totalCommission)}</td><td>{rupees(row.tds)}</td><td>{rupees(row.netCommission)}</td><td>{rupees(row.paidAmount)}</td><td>{rupees(row.balanceAmount)}</td><td><span className={`badge ${row.fullSettlement ? "available" : "booked"}`}>{row.fullSettlement ? "Yes" : "No"}</span></td><td>{row.paymentMethod || "—"}</td><td>{row.chequeNumber || "—"}</td><td>{row.bankName || "—"}</td><td>{displayDate(row.chequeDate)}</td></>}
    </tr>)}</tbody></table></div>
    {!rows.length && <p className="empty">No commission payments match these filters.</p>}
    {pages > 1 && <nav className="report-pages" aria-label="Report pages">{page > 1 && <Link href={`${path}?${query({ page: String(page - 1) })}`}>← Previous</Link>}<span>Page {page} of {pages}</span>{page < pages && <Link href={`${path}?${query({ page: String(page + 1) })}`}>Next →</Link>}</nav>}
    </section>
  </MasterDataLayout>;
}
