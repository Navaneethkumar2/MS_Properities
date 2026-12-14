import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import Form from "next/form";
import { db } from "../../../lib/db";
import { approvedPaid, customerBooking, money } from "../../../lib/customer-workflows";
import MasterDataLayout from "../../master-data-layout";
import { AgreementUploadForm, RegistrationDocumentForm, RegistrationFeeForm, RegistrationReceiptForm } from "../../customer-workflow-forms";

export const dynamic = "force-dynamic";

const working: Record<string, string> = {
  create: "/operations?view=customers&customerAction=new",
  nextPayment: "/operations?view=sales&customerAction=renewal",
  viewcustomer: "/operations?view=customers&customerAction=view",
  edit: "/operations?view=customers&customerAction=update",
  releaseOrBlockCustomer: "/operations?view=customers&customerAction=customer-block",
};
const workflows: Record<string, { title: string; active: string }> = {
  printAgreement: { title: "Customer Agreement Print", active: "agreement-print" },
  uploadAgreementDocuments: { title: "Upload Agreement Documents", active: "agreement-upload" },
  registrationfeeentry: { title: "Customer Registration Fee Entry", active: "registration-fee" },
  showUploadReceiptForm: { title: "Upload Registration Fee Receipt", active: "registration-receipt" },
  showUploadForm: { title: "Upload Registration Documents", active: "registration-documents" },
};

export default async function Page({ params, searchParams }: { params: Promise<{ action: string }>; searchParams: Promise<{ customerId?: string }> }) {
  const { action } = await params;
  if (working[action]) redirect(working[action]);
  const workflow = workflows[action];
  if (!workflow) notFound();
  const query = await searchParams;
  const result = query.customerId ? await customerBooking(query.customerId) : null;
  const branches = action === "registrationfeeentry" ? await db.branch.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }) : [];
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  const paid = result ? approvedPaid(result.booking) : 0;
  const agreed = result ? Number(result.booking.agreedPrice) : 0;
  const balance = Math.max(0, agreed - paid);
  return <MasterDataLayout section="customer-action" customerView={workflow.active}>
    <div className="page-title"><div><h1>{workflow.title}</h1></div></div>
    <section className="panel op-panel">
      <Form className="agent-lookup" action={`/sales/${action}`}><label>Customer ID *<input name="customerId" required defaultValue={query.customerId || ""} placeholder="Customer ID, mobile or email"/></label><button>Submit</button></Form>
      {query.customerId && !result && <p className="error">No customer booking was found for “{query.customerId}”.</p>}
      {result && <>
        <h2>Property Details</h2><dl className="workflow-details"><div><dt>Customer ID</dt><dd>{result.customer.code}</dd></div><div><dt>Customer Name</dt><dd>{result.customer.name}</dd></div><div><dt>Mobile No</dt><dd>{result.customer.phone}</dd></div><div><dt>Project Name</dt><dd>{result.booking.plot.venture.name}</dd></div><div><dt>Plot No</dt><dd>{result.booking.plot.number}</dd></div><div><dt>Plot Size</dt><dd>{result.booking.plot.length.toString()} × {result.booking.plot.width.toString()} ft</dd></div><div><dt>Plot Cost</dt><dd>{money(agreed)}</dd></div><div><dt>Paid Amount</dt><dd>{money(paid)}</dd></div><div><dt>Balance</dt><dd>{money(balance)}</dd></div></dl>
        {action === "printAgreement" && <div className="page-form-actions"><Link className="button-link" href={`/sales/agreement/${result.booking.id}`}>Open printable agreement</Link></div>}
        {action === "uploadAgreementDocuments" && <><h2>Upload Signed Agreement Documents</h2><AgreementUploadForm bookingId={result.booking.id}/></>}
        {action === "registrationfeeentry" && (balance > 0 ? <p className="error">Registration can be entered after clearing the plot balance of {money(balance)}.</p> : <><h2>Enter Registration Fee Payment</h2><RegistrationFeeForm bookingId={result.booking.id} branches={branches} branchId={result.booking.branchId || branches[0]?.id || ""} today={today}/></>)}
        {action === "showUploadReceiptForm" && (!result.booking.registration ? <p className="error">Registration amount has not been entered for this customer.</p> : <RegistrationReceiptForm bookingId={result.booking.id}/>)}
        {action === "showUploadForm" && (balance > 0 ? <p className="error">Clear the plot balance of {money(balance)} first.</p> : !result.booking.registration ? <p className="error">Enter the registration fee first.</p> : <RegistrationDocumentForm bookingId={result.booking.id} today={today}/>)}
      </>}
    </section>
  </MasterDataLayout>;
}
