import { notFound } from "next/navigation";
import { db } from "../../../../lib/db";
import { approvedPaid, money } from "../../../../lib/customer-workflows";
import MasterDataLayout from "../../../master-data-layout";
import PageBreadcrumb from "../../../page-breadcrumb";
import PrintButton from "../../../print-button";

export const dynamic = "force-dynamic";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const booking = await db.booking.findUnique({ where: { id }, include: { customer: true, plot: { include: { venture: true } }, payments: true, customerDocuments: true } });
  if (!booking) notFound();
  return <MasterDataLayout section="customer-action" customerView="agreement-print">
    <div className="page-title print-hidden">
      <div><h1>Customer Agreement</h1></div>
      <div className="page-title-right">
        <PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Customers", href: "/operations?view=customers" }, { label: "Customer Agreement" }]} />
        <PrintButton label="Print Agreement"/>
      </div>
    </div>
    <article className="panel op-panel printable-document"><h1>Plot Sale Agreement</h1><p>Customer ID: <strong>{booking.customer.code}</strong></p><dl className="workflow-details"><div><dt>Customer</dt><dd>{booking.customer.name}</dd></div><div><dt>Mobile</dt><dd>{booking.customer.phone}</dd></div><div><dt>Email</dt><dd>{booking.customer.email || "—"}</dd></div><div><dt>Project</dt><dd>{booking.plot.venture.name}</dd></div><div><dt>Plot No</dt><dd>{booking.plot.number}</dd></div><div><dt>Dimensions</dt><dd>{booking.plot.length.toString()} × {booking.plot.width.toString()} ft</dd></div><div><dt>Agreed Price</dt><dd>{money(booking.agreedPrice)}</dd></div><div><dt>Paid Amount</dt><dd>{money(approvedPaid(booking))}</dd></div><div><dt>Booked Date</dt><dd>{booking.bookedAt.toLocaleDateString("en-IN")}</dd></div></dl><h2>Plot Boundaries</h2><dl className="workflow-details"><div><dt>North</dt><dd>{booking.plot.north}</dd></div><div><dt>South</dt><dd>{booking.plot.south}</dd></div><div><dt>East</dt><dd>{booking.plot.east}</dd></div><div><dt>West</dt><dd>{booking.plot.west}</dd></div></dl><p className="agreement-note">This document records the customer, plot, agreed consideration and payment summary maintained in MS Properties HUB.</p><div className="signature-row"><span>Customer signature</span><span>Authorized signature</span></div></article>
  </MasterDataLayout>;
}
