import { notFound, redirect } from "next/navigation";
import Form from "next/form";
import { db } from "../../../lib/db";
import { money } from "../../../lib/customer-workflows";
import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";
import { ReceiptUpdateForm } from "../../customer-workflow-forms";
import PrintButton from "../../print-button";

export const dynamic = "force-dynamic";

const config: Record<string, { title: string; active: string }> = {
  updateReceipt: { title: "Update Receipt", active: "update-receipt" },
  showinvoiceDetails: { title: "View Receipt Details", active: "print-receipt" },
};

export default async function Page({ params, searchParams }: { params: Promise<{ action: string }>; searchParams: Promise<{ receiptId?: string }> }) {
  const { action } = await params;
  if (action === "viewUploadReceipt") redirect("/operations?view=sales&customerAction=receipt-upload");
  const page = config[action];
  if (!page) notFound();
  const query = await searchParams;
  const receipt = query.receiptId ? await db.payment.findFirst({ where: { OR: [{ id: query.receiptId }, { reference: query.receiptId }] }, include: { booking: { include: { customer: true, plot: { include: { venture: true } } } } } }) : null;
  return <MasterDataLayout section="customer-action" customerView={page.active}>
    <div className="page-title">
      <div><h1>{page.title}</h1></div>
      <div className="page-title-right">
        <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Customers", href: "/operations?view=customers" }, { label: page.title }]} />
        {receipt && action === "showinvoiceDetails" && <PrintButton label="Print Receipt"/>}
      </div>
    </div>
    <section className="panel op-panel">
      <Form className="agent-lookup" action={`/paymenthistory/${action}`}><label>Receipt ID *<input name="receiptId" required defaultValue={query.receiptId || ""} placeholder="Receipt ID or reference"/></label><button>Submit</button></Form>
      {query.receiptId && !receipt && <p className="error">No receipt was found for “{query.receiptId}”.</p>}
      {receipt && action === "updateReceipt" && <ReceiptUpdateForm payment={{ id: receipt.id, amount: receipt.amount.toString(), date: receipt.date.toISOString().slice(0,10), method: receipt.method, reference: receipt.reference }}/>} 
      {receipt && action === "showinvoiceDetails" && <article className="receipt printable-document"><h1>Payment Receipt</h1><p>Receipt ID: <strong>{receipt.id}</strong></p><dl className="workflow-details"><div><dt>Customer ID</dt><dd>{receipt.booking.customer.code}</dd></div><div><dt>Customer</dt><dd>{receipt.booking.customer.name}</dd></div><div><dt>Project</dt><dd>{receipt.booking.plot.venture.name}</dd></div><div><dt>Plot No</dt><dd>{receipt.booking.plot.number}</dd></div><div><dt>Paid Amount</dt><dd>{money(receipt.amount)}</dd></div><div><dt>Payment Method</dt><dd>{receipt.method.replaceAll("_", " ")}</dd></div><div><dt>Paid Date</dt><dd>{receipt.date.toLocaleDateString("en-IN")}</dd></div><div><dt>Reference</dt><dd>{receipt.reference}</dd></div><div><dt>Status</dt><dd>{receipt.approval}</dd></div></dl></article>}
    </section>
  </MasterDataLayout>;
}
