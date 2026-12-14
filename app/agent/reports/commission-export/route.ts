import { currentAdmin } from "../../../../lib/auth";
import { commissionRows, type CommissionKind } from "../../commission-data";
import { displayDate } from "../../report-data";

export const dynamic = "force-dynamic";
const csv = (value: unknown) => { const raw = String(value ?? ""); const safe = /^[=+@\-\t\r]/.test(raw) ? `'${raw}` : raw; return `"${safe.replaceAll('"', '""')}"`; };

export async function GET(request: Request) {
  if (!await currentAdmin()) return new Response("Unauthorized", { status: 401 });
  const p = new URL(request.url).searchParams;
  const kind: CommissionKind = p.get("kind") === "SETTLEMENT" ? "SETTLEMENT" : "ADVANCE";
  const { rows } = await commissionRows(kind, { agent: p.get("agent") || undefined, branch: p.get("branch") || undefined, from: p.get("from") || undefined, to: p.get("to") || undefined }, false);
  const common = ["Agent Code", "Agent Name", "Cadre", "Branch", "Receipt ID", "Paid Date"];
  const header = kind === "ADVANCE" ? [...common, "Advance Amount Paid", "TDS", "Net Commission"] : [...common, "Direct Sale Collection", "Direct Sale Commission", "Under Sale Collection", "Under Sale Commission", "Total Commission", "TDS", "Net Commission", "Paid Amount", "Balance Amount", "Full Settlement", "Payment Method", "Cheque Number", "Bank Name", "Cheque Date"];
  const lines = rows.map(row => {
    const base = [row.agent.memberCode, row.agent.name, row.agent.level?.name || "Agent", row.agent.branch?.name || "", row.receiptId, displayDate(row.paidDate)];
    return kind === "ADVANCE" ? [...base, row.advanceAmount, row.tds, row.netCommission] : [...base, row.directSaleCollection, row.directSaleCommission, row.underSaleCollection, row.underSaleCommission, row.totalCommission, row.tds, row.netCommission, row.paidAmount, row.balanceAmount, row.fullSettlement ? "Yes" : "No", row.paymentMethod, row.chequeNumber, row.bankName, displayDate(row.chequeDate)];
  });
  const body = "\uFEFF" + [header, ...lines].map(row => row.map(csv).join(",")).join("\r\n") + "\r\n";
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${kind === "ADVANCE" ? "advance" : "settlement"}-commissions.csv"`, "Cache-Control": "private, no-store" } });
}
