import { redirect } from "next/navigation";
import Form from "next/form";
import Link from "next/link";
import { db } from "../../lib/db";
import { currentActor } from "../../lib/team-auth";
import { canReview, moneyValue } from "../../lib/operations-rules";
import {
  formatPaise,
  expenseCategories,
  expenseLabel,
} from "../../lib/expense-options";
import { ledger } from "../../lib/reports";
import ActionForm from "./form";
import ReferenceHelp from "../reference-help";
import CustomerPropertyFields from "./customer-property-fields";
import { archivedPlotIds } from "../../lib/plot-archive";
export const dynamic = "force-dynamic";
const money = (v: string) => formatPaise(moneyValue(v, true));
function Input({
  label,
  name,
  value,
  type = "text",
  required = true,
}: {
  label: string;
  name: string;
  value?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label>
      {label}{required && !label.includes("*") ? " *" : ""}
      <input
        name={name}
        type={type}
        defaultValue={value}
        required={required}
        maxLength={1000}
        {...(type === "number" ? { step: ".01", min: 0 } : {})}
      />
    </label>
  );
}
function ProofField() {
  return (
    <label>
      Payment / expense proof *
      <input
        type="file"
        name="proof"
        accept="image/jpeg,image/png,application/pdf"
        required
      />
      <small>
        JPEG, PNG or PDF, up to 5 MB. UPI screenshot, cash receipt or transfer
        receipt.
      </small>
    </label>
  );
}
function PaymentFields() {
  return (
    <>
      <div className="form-grid">
        <Input label="Amount (₹)" name="amount" type="number" />
        <Input
          label="Date"
          name="date"
          type="date"
          value={new Intl.DateTimeFormat("en-CA", {
            timeZone: "Asia/Kolkata",
          }).format(new Date())}
        />
        <label>
          Method
          <select name="method">
            <option value="UPI">UPI</option>
            <option value="CASH">Cash</option>
            <option value="BANK_TRANSFER">Bank transfer</option>
          </select>
        </label>
        <Input label="Receipt / transaction reference" name="reference" />
      </div>
      <ProofField />
    </>
  );
}
function Badge({ status }: { status: string }) {
  return (
    <span
      className={`badge ${status === "APPROVED" ? "available" : status === "REJECTED" ? "blocked" : "booked"}`}
    >
      {status.toLowerCase()}
    </span>
  );
}
export default async function Operations({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const actor = await currentActor();
  if (!actor) redirect("/team");
  const f = await searchParams;
  const view = f.view || "sales";
  const archived = await archivedPlotIds();
  const [branches, levels, members, ventures, states] = await Promise.all([
    db.branch.findMany({ orderBy: { name: "asc" } }),
    db.hierarchyLevel.findMany({ orderBy: { position: "asc" } }),
    db.staff.findMany({
      where: actor.admin
        ? f.agent
          ? {
              role: "AGENT",
              ...(f.agent === "blocked" ? { blocked: true } : {}),
            }
          : {}
        : actor.manager
          ? { branchId: actor.branchId }
          : { id: actor.id },
      include: { level: true },
      orderBy: { name: "asc" },
    }),
    db.venture.findMany({
      include: { plots: { where: { id: { notIn: [...archived] } }, orderBy: { number: "asc" } } },
      orderBy: { name: "asc" },
    }),
    db.masterState.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  const branchOptions = actor.admin
    ? branches
    : branches.filter((b) => b.id === actor.branchId);
  const scope = actor.admin
    ? {}
    : actor.manager && actor.branchId
      ? { branchId: actor.branchId }
      : { agentId: actor.id };
  const bookings = ["sales", "customers"].includes(view)
    ? await db.booking.findMany({
        where: scope,
        include: {
          customer: true,
          plot: { include: { venture: true } },
          payments: { orderBy: { createdAt: "desc" } },
        },
        orderBy: { bookedAt: "desc" },
      })
    : [];
  const customerList =
    view === "customers"
      ? await db.customer.findMany({
          where: actor.admin
            ? {}
            : { bookings: { some: { ...scope, rejected: false } } },
          include: {
            _count: { select: { bookings: true } },
            identityDocuments: { select: { kind: true, name: true } },
            bookings: {
              include: { plot: { include: { venture: true } }, payments: { orderBy: { createdAt: "desc" } } },
              orderBy: { bookedAt: "desc" },
            },
          },
          orderBy: { name: "asc" },
        })
      : [];
  const customerBookingIds = customerList.flatMap(customer => customer.bookings.map(booking => booking.id));
  const paymentArchives = view === "customers" && f.customerAction === "update" && customerBookingIds.length
    ? await db.paymentArchive.findMany({ where: { bookingId: { in: customerBookingIds } }, orderBy: { archivedAt: "desc" } }).catch(() => [])
    : [];
  const entryScope = actor.admin
    ? {}
    : actor.manager && actor.branchId
      ? { branchId: actor.branchId }
      : { submittedBy: actor.key };
  const reviews =
    view === "reviews"
      ? await db.payment.findMany({
          where: entryScope,
          include: { booking: { include: { plot: true, customer: true } } },
          orderBy: { createdAt: "desc" },
        })
      : [];
  const expenses =
    view === "expenses" || view === "reviews"
      ? await db.expense.findMany({
          where: entryScope,
          orderBy: { date: "desc" },
        })
      : [];
  let reportError = "";
  const rows =
    view === "reports"
      ? await ledger(actor, f).catch((e) => {
          reportError =
            e instanceof Error ? e.message : "Unable to load report.";
          return [];
        })
      : [];
  const events =
    view === "activity"
      ? await db.auditEvent.findMany({
          where: actor.admin ? {} : { actorKey: actor.key },
          orderBy: { createdAt: "desc" },
          take: 200,
        })
      : [];
  const reviewIds = [...reviews.map((p) => p.id), ...expenses.map((e) => e.id)];
  const auditRows = reviewIds.length
    ? await db.auditEvent.findMany({
        where: { targetId: { in: reviewIds } },
        orderBy: { createdAt: "desc" },
      })
    : [];
  const query = new URLSearchParams(
    Object.entries(f).filter((x): x is [string, string] => !!x[1]),
  );
  query.delete("view");
  const tabs: [string, string][] = [
    ["sales", "Sales & plots"],
    ["customers", "Customers"],
    ["reviews", "Approvals"],
    ["expenses", "Expenses"],
    ["reports", "Day book & reports"],
    ...(actor.admin
      ? [["team", "Team & hierarchy"] as [string, string]]
      : [["profile", "My profile"] as [string, string]]),
    ["activity", "Activity"],
  ];
  const hidden = (name: string, value: string) => (
    <input type="hidden" name={name} value={value} />
  );
  const branchField = (
    <label>
      Parent branch
      <select name="branchId" required>
        {branchOptions.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </select>
    </label>
  );
  const proofLink = (id: string | null) =>
    id ? (
      <a href={`/proofs/${id}`} target="_blank" rel="noreferrer">
        View proof ↗
      </a>
    ) : (
      <small>Legacy record · no proof</small>
    );
  const displayedCustomers = f.customerAction === "update" && f.customerId
    ? customerList.filter(customer => customer.id === f.customerId)
    : customerList;
  const pageTitle = view === "customers"
    ? f.customerAction === "new" ? "Add Customer"
      : f.customerAction === "view" ? "View Customers"
        : f.customerAction === "update" ? "Update Customer"
          : "Customers"
    : tabs.find((tab) => tab[0] === view)?.[1] || "Operations";
  return (
    <>
          <div className="page-title">
            <div>
              <h1>{pageTitle}</h1>
            </div>
          </div>
          {view === "sales" && (
            <>
              <section className="panel op-panel">
                <h2>Venture inventory</h2>
                <Form className="toolbar" action="/operations">
                  <input type="hidden" name="view" value="sales" />
                  <input
                    name="q"
                    placeholder="Search venture or plot"
                    defaultValue={f.q}
                  />
                  <button>Search</button>
                </Form>
                <div className="inventory-grid">
                  {ventures.flatMap((v) =>
                    v.plots
                      .filter((p) =>
                        `${v.name} ${p.number}`
                          .toLowerCase()
                          .includes((f.q || "").toLowerCase()),
                      )
                      .map((p) => (
                        <article className="booking-card" key={p.id}>
                          <span className="eyebrow">{v.name}</span>
                          <h2>Plot {p.number}</h2>
                          <Badge status={p.status} />
                          <p>
                            {p.length.toString()} × {p.width.toString()} ft ·{" "}
                            {money(p.price.toString())}
                          </p>
                          <small>
                            N: {p.north} · S: {p.south}
                            <br />
                            E: {p.east} · W: {p.west}
                          </small>
                          {p.status === "AVAILABLE" && (
                            <details>
                              <summary>Block this plot</summary>
                              <ActionForm
                                kind="block"
                                label="Submit block & proof"
                              >
                                {hidden("plotId", p.id)}
                                <div className="form-grid">
                                  <Input label="Customer name" name="name" />
                                  <Input
                                    label="Customer mobile"
                                    name="phone"
                                    type="tel"
                                  />
                                  <Input
                                    label="Discount given (₹)"
                                    name="discount"
                                    type="number"
                                    value="0"
                                  />
                                  {branchField}
                                </div>
                                <p>
                                  Final price = listed price minus discount. A
                                  customer login is not required yet.
                                </p>
                                <PaymentFields />
                              </ActionForm>
                            </details>
                          )}
                        </article>
                      )),
                  )}
                </div>
                {!ventures.some((v) => v.plots.length) && (
                  <p>
                    No plots yet. Super Admin can add ventures and plots in the
                    portfolio.
                  </p>
                )}
              </section>
              <h2>Blocks & sales history</h2>
              <div className="booking-grid">
                {bookings.map((b) => {
                  const paid = b.payments
                    .filter((p) => p.approval === "APPROVED")
                    .reduce((s, p) => s + moneyValue(p.amount.toString()), 0n);
                  return (
                    <article className="booking-card" key={b.id}>
                      <span className="eyebrow">{b.plot.venture.name}</span>
                      <h2>Plot {b.plot.number}</h2>
                      <Badge status={b.rejected ? "REJECTED" : b.plot.status} />
                      <p>
                        {b.customer.name} · {b.customer.phone}
                      </p>
                      <div className="booking-amounts">
                        <div>
                          <small>Listed / discount</small>
                          {money(
                            (b.listedPrice || b.agreedPrice).toString(),
                          )} / {money(b.discount.toString())}
                        </div>
                        <div>
                          <small>Agreed / approved paid</small>
                          {money(b.agreedPrice.toString())} /{" "}
                          {formatPaise(paid)}
                        </div>
                        <div>
                          <small>Balance</small>
                          {formatPaise(
                            moneyValue(b.agreedPrice.toString()) - paid,
                          )}
                        </div>
                      </div>
                      <details>
                        <summary>Payment history</summary>
                        {b.payments.map((p) => (
                          <div className="history-row" key={p.id}>
                            {money(p.amount.toString())} · {p.method} ·{" "}
                            <Badge status={p.approval} />
                            {proofLink(p.proofId)}
                            <small>
                              {p.reference} ·{" "}
                              {p.date.toISOString().slice(0, 10)}
                            </small>
                          </div>
                        ))}
                      </details>
                      {!b.rejected && !b.soldAt && b.plot.status !== "SOLD" && (
                        <>
                          <details>
                            <summary>Add payment</summary>
                            <ActionForm kind="payment" label="Submit payment">
                              {hidden("bookingId", b.id)}
                              <PaymentFields />
                            </ActionForm>
                          </details>
                          {actor.admin && (
                            <details>
                              <summary>Confirm final sale</summary>
                              <ActionForm
                                kind="sold"
                                label="Confirm sale as Sold"
                              >
                                {hidden("id", b.id)}
                                <p>
                                  Only Super Admin may confirm. All payments
                                  must be approved and the balance must be zero.
                                </p>
                              </ActionForm>
                            </details>
                          )}
                        </>
                      )}
                      {b.rejected && (
                        <p>
                          Initial proof rejected. Plot released; a new block
                          needs fresh proof.
                        </p>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          )}
          {view === "customers" && f.customerAction === "view" && (
            <section className="panel op-panel">
              <div className="table-scroll">
                <table className="customers-table">
                  <thead><tr><th>Customer ID</th><th>Customer</th><th>Contact</th><th>Location</th><th>Bookings</th><th>Portal status</th><th>Actions</th></tr></thead>
                  <tbody>
                    {customerList.map(customer => (
                      <tr key={customer.id}>
                        <td><strong>{customer.code}</strong></td>
                        <td><strong>{customer.name}</strong><small>{customer.guardianName || "—"}</small></td>
                        <td>{customer.phone}<small>{customer.email || "No email"}</small></td>
                        <td>{customer.city || "—"}<small>{customer.state || "—"}</small></td>
                        <td>{customer._count.bookings}</td>
                        <td><Badge status={customer.blocked ? "REJECTED" : customer.passwordHash ? "APPROVED" : "PENDING"} /></td>
                        <td><div className="row-actions">
                          <Link href={`/operations?view=customers&customerAction=update&customerId=${encodeURIComponent(customer.id)}`} title={`Edit ${customer.name}`} aria-label={`Edit ${customer.name}`}><i className="fa-solid fa-pen-to-square" aria-hidden="true" /></Link>
                          <ActionForm kind="deleteCustomer" label={`Delete ${customer.name}`} iconClass="fa-solid fa-trash" className="customer-delete-action table-delete-action" confirmMessage={`Delete ${customer.name}, archive removal history, and release their plot(s)? This cannot be undone.`}>
                            {hidden("id", customer.id)}
                          </ActionForm>
                        </div></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!customerList.length && <div className="empty"><h2>No customers found</h2><p>Create a customer to see them here.</p></div>}
            </section>
          )}
          {view === "customers" && f.customerAction !== "view" && (
            <div className="booking-grid">
              {actor.admin && (!f.customerAction || f.customerAction === "new") && (
                <article className="booking-card customer-add-card">
                  <h2>Add customer</h2>
                  <ActionForm kind="createCustomer" label="Create customer">
                    <CustomerPropertyFields
                      agents={members.filter(member => member.role === "AGENT" && !member.blocked).map(member => ({ id: member.id, name: member.name, code: member.memberCode }))}
                      projects={ventures
                        .filter(venture => venture.plots.some(plot => plot.status === "AVAILABLE"))
                        .map(venture => ({
                          id: venture.id,
                          name: venture.name,
                          pricePerSqYard: venture.pricePerSqYard.toString(),
                          plots: venture.plots
                            .filter(plot => plot.status === "AVAILABLE")
                            .map(plot => ({ id: plot.id, number: plot.number, length: plot.length.toString(), width: plot.width.toString(), price: plot.price.toString(), status: plot.status })),
                        }))}
                    />
                    <h3>Personal Details</h3>
                    <div className="form-grid">
                      <Input label="Customer name *" name="name" />
                      <Input label="Father / Husband name" name="guardianName" />
                      <label>Gender *<select name="gender" required defaultValue=""><option value="">Select gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></label>
                      <Input label="Join date" name="joinDate" type="date" value={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())} />
                      <Input label="Date of birth" name="dateOfBirth" type="date" />
                      <Input label="Mobile number" name="phone" />
                      <label>Paid branch *<select name="paidBranchId" required defaultValue=""><option value="">Select branch</option>{branches.filter(branch => branch.active).map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
                      <Input label="Nominee name" name="nomineeName" />
                      <Input label="Nominee relation" name="nomineeRelation" />
                    </div>
                    <h3>Address</h3>
                    <div className="form-grid">
                      <Input label="Address 1" name="address1" />
                      <Input label="Address 2" name="address2" required={false} />
                      <Input label="City" name="city" />
                      <label>State *<select name="state" required defaultValue=""><option value="">Select state</option>{states.map(state => <option key={state.id} value={state.name}>{state.name}</option>)}</select></label>
                    </div>
                    <h3>Documents and PAN</h3>
                    <div className="form-grid">
                      <Input label="PAN number (optional)" name="panNumber" required={false} />
                      <label>Aadhaar ID proof<input name="aadhaar" type="file" accept="image/jpeg,image/png,application/pdf" /></label>
                      <label>Customer photo<input name="photo" type="file" accept="image/jpeg,image/png" /></label>
                      <label>Customer application<input name="application" type="file" accept="image/jpeg,image/png,application/pdf" /></label>
                    </div>
                    <h3>Account Creation</h3>
                    <div className="form-grid">
                      <label>Customer Portal Email (optional)<input name="customerPortalEmail" type="email" autoComplete="off" defaultValue="" maxLength={254} /></label>
                      <label>Customer Portal Password (optional; 12–128 characters)<input name="customerPortalPassword" type="password" autoComplete="new-password" defaultValue="" minLength={12} maxLength={128} /></label>
                    </div>
                    <h3>Payment Details</h3>
                    <div className="form-grid">
                      <Input label="Booking amount" name="bookingAmount" type="number" />
                      <label>Pay mode *<select name="bookingPayMode" required defaultValue=""><option value="">Select mode</option><option value="CASH">Cash</option><option value="BANK_TRANSFER">Bank Transfer</option><option value="CHEQUE">Cheque</option><option value="CARD">Swipe</option><option value="UPI">UPI</option></select></label>
                      <Input label="Payment date" name="paymentDate" type="date" value={new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date())} />
                      <Input label="Receipt / transaction reference" name="paymentReference" />
                    </div>
                    <ProofField />
                    <small>Email and password can be added later to activate customer portal access.</small>
                  </ActionForm>
                </article>
              )}
              {displayedCustomers.map((c) => (
                <article className={`booking-card ${f.customerAction === "update" ? "customer-add-card customer-update-card" : ""}`} key={c.id}>
                  <div className="customer-card-summary">
                    <h2>{c.name}</h2>
                    <p>{c.code} · {c.phone} · {c.email || "No email yet"}</p>
                    <p>{c.city || "No city"}{c.state ? `, ${c.state}` : ""} · {c._count.bookings} booking{c._count.bookings === 1 ? "" : "s"}</p>
                    <Badge status={c.passwordHash ? "APPROVED" : "PENDING"} />
                    <small>{c.passwordHash ? "Customer login is active" : "Complete this record to enable customer login"}</small>
                  </div>
                  {(actor.admin || !c.passwordHash) && (
                    <details className="customer-edit-action" open={f.customerAction === "update" && f.customerId === c.id}>
                      <summary className="customer-card-button">
                        <i className="fa-solid fa-pen-to-square" aria-hidden="true" />
                        {c.passwordHash ? "Edit customer" : "Complete customer"}
                      </summary>
                      <ActionForm kind="customer" label="Save customer">
                        {hidden("id", c.id)}
                        <h3>Customer details</h3>
                        <div className="form-grid">
                          <Input label="Customer name" name="name" value={c.name} />
                          <Input label="Mobile number" name="phone" value={c.phone} />
                          <Input label="Father / Husband name" name="guardianName" value={c.guardianName} required={false} />
                          <label>Gender<select name="gender" defaultValue={c.gender || ""}><option value="">Not specified</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></label>
                          <Input label="Join date" name="joinDate" type="date" value={c.joinDate?.toISOString().slice(0, 10) || ""} required={false} />
                          <Input label="Date of birth" name="dateOfBirth" type="date" value={c.dateOfBirth?.toISOString().slice(0, 10) || ""} required={false} />
                          <label>Paid branch<select name="paidBranchId" defaultValue={c.paidBranchId || ""}><option value="">Not assigned</option>{branches.filter(branch => branch.active).map(branch => <option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label>
                          <Input label="Nominee name" name="nomineeName" value={c.nomineeName} required={false} />
                          <Input label="Nominee relation" name="nomineeRelation" value={c.nomineeRelation} required={false} />
                        </div>
                        <h3>Address</h3>
                        <div className="form-grid">
                          <Input label="Address 1" name="address1" value={c.address1} required={false} />
                          <Input label="Address 2" name="address2" value={c.address2} required={false} />
                          <Input label="City" name="city" value={c.city} required={false} />
                          <label>State<select name="state" defaultValue={c.state}><option value="">Not specified</option>{states.map(state => <option key={state.id} value={state.name}>{state.name}</option>)}</select></label>
                        </div>
                        <h3>Documents and PAN</h3>
                        <div className="form-grid">
                          <Input label="PAN number (optional)" name="panNumber" value={c.panNumber} required={false} />
                          <label>Aadhaar ID proof (optional replacement)<input name="aadhaar" type="file" accept="image/jpeg,image/png,application/pdf" /><small>{c.identityDocuments.find(document => document.kind === "AADHAAR")?.name || "No Aadhaar uploaded"}</small></label>
                          <label>Customer photo (optional replacement)<input name="photo" type="file" accept="image/jpeg,image/png" /><small>{c.identityDocuments.find(document => document.kind === "PHOTO")?.name || "No photo uploaded"}</small></label>
                          <label>Customer application (optional replacement)<input name="application" type="file" accept="image/jpeg,image/png,application/pdf" /><small>{c.identityDocuments.find(document => document.kind === "APPLICATION")?.name || "No application uploaded"}</small></label>
                        </div>
                        <h3>Portal access</h3>
                        <div className="form-grid">
                          <Input label="Email for login (optional)" name="email" type="email" value={c.email || ""} required={false} />
                          <Input label="Password (12–128 characters; leave blank to keep)" name="password" type="password" required={false} />
                        </div>
                      </ActionForm>
                      <h3>Payment Details</h3>
                      {c.bookings.length ? c.bookings.map(booking => <div className="customer-payment-summary" key={booking.id}>
                        <strong>{booking.plot.venture.name} · Plot {booking.plot.number}</strong>
                        <small>Agreed price: {money(booking.agreedPrice.toString())}</small>
                        {booking.payments.length ? booking.payments.map(payment => <div className="history-row" key={payment.id}>
                          {money(payment.amount.toString())} · {expenseLabel(payment.method)} · <Badge status={payment.approval} />
                          <small>{payment.date.toISOString().slice(0, 10)} · {payment.reference}</small>
                          {proofLink(payment.proofId)}
                          <details><summary>Correct payment</summary>
                            <ActionForm kind="correctPayment" label="Archive old payment and save correction" confirmMessage="Archive this payment and create the corrected entry?">
                              {hidden("paymentId", payment.id)}
                              <div className="form-grid">
                                <Input label="Corrected amount" name="amount" type="number" value={payment.amount.toString()} />
                                <Input label="Corrected date" name="date" type="date" value={payment.date.toISOString().slice(0, 10)} />
                                <label>Corrected method<select name="method" defaultValue={payment.method}><option value="CASH">Cash</option><option value="BANK_TRANSFER">Bank Transfer</option><option value="CHEQUE">Cheque</option><option value="CARD">Swipe</option><option value="UPI">UPI</option></select></label>
                                <Input label="Corrected reference" name="reference" value={payment.reference} />
                                <label>Reason for correction<textarea name="reason" required maxLength={1000} /></label>
                              </div>
                              <ProofField />
                            </ActionForm>
                          </details>
                        </div>) : <small>No payments recorded.</small>}
                        {paymentArchives.filter(archive => archive.bookingId === booking.id).length > 0 && <details className="payment-archive-list">
                          <summary>Archived payment corrections ({paymentArchives.filter(archive => archive.bookingId === booking.id).length})</summary>
                          {paymentArchives.filter(archive => archive.bookingId === booking.id).map(archive => <div className="history-row" key={archive.id}>
                            <strong>{archive.originalPaymentId}</strong> · {money(archive.amount.toString())} · {expenseLabel(archive.method)}
                            <small>{archive.date.toISOString().slice(0, 10)} · {archive.reference}</small>
                            <small>Reason: {archive.reason} · Replaced by {archive.replacementPaymentId}</small>
                            {archive.proofData && <a href={`/payment-archives/${archive.id}/proof`} target="_blank" rel="noreferrer">View archived proof ↗</a>}
                          </div>)}
                        </details>}
                      </div>) : <p>No booking or payment details are linked to this customer.</p>}
                    </details>
                  )}
                  {actor.admin && f.customerAction !== "update" && (
                    <ActionForm
                      kind="blockCustomer"
                      label={c.blocked ? "Unblock customer" : "Block customer"}
                    >
                      {hidden("id", c.id)}
                      {hidden("blocked", String(!c.blocked))}
                    </ActionForm>
                  )}
                  {actor.admin && (
                    <ActionForm
                      kind="deleteCustomer"
                      label={`Delete ${c.name}`}
                      iconClass="fa-solid fa-trash"
                      className="customer-delete-action"
                      confirmMessage={`Delete ${c.name}, their payment history, and release their plot(s)? This cannot be undone.`}
                    >
                      {hidden("id", c.id)}
                    </ActionForm>
                  )}
                </article>
              ))}
            </div>
          )}
          {view === "reviews" && (
            <section className="panel op-panel">
              <h2>Payment & expense review</h2>
              <p>
                Agents cannot approve their own submissions. Review history is
                retained.
              </p>
              {[
                ...reviews.map((p) => ({
                  ...p,
                  type: "Payment",
                  label: `Plot ${p.booking.plot.number} · ${p.booking.customer.name}`,
                })),
                ...expenses.map((e) => ({
                  ...e,
                  type: "Expense",
                  label: e.title,
                })),
              ].map((e) => (
                <article className="review-card" key={e.id}>
                  <div>
                    <h3>
                      {e.type} · {e.label}
                    </h3>
                    <strong>{money(e.amount.toString())}</strong>{" "}
                    <Badge status={e.approval} />
                    <p>{proofLink(e.proofId)}</p>
                    <small>
                      {e.date.toISOString().slice(0, 10)} · {e.reference}
                    </small>
                  </div>
                  {e.approval === "PENDING" && canReview(actor, e) && (
                    <ActionForm
                      kind={
                        e.type === "Payment" ? "reviewPayment" : "reviewExpense"
                      }
                      label="Submit decision"
                    >
                      {hidden("id", e.id)}
                      <label>
                        Decision
                        <select name="decision">
                          <option value="APPROVED">Approve</option>
                          <option value="REJECTED">Reject</option>
                        </select>
                      </label>
                      <Input label="Review note" name="note" required={false} />
                    </ActionForm>
                  )}
                  <div>
                    {auditRows
                      .filter((a) => a.targetId === e.id)
                      .map((a) => (
                        <small key={a.id}>
                          {a.action.replaceAll("_", " ")} · {a.actorName} (
                          {a.actorRole}) ·{" "}
                          {a.createdAt.toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}
                          {a.details && ` · ${a.details}`}
                        </small>
                      ))}
                  </div>
                </article>
              ))}
            </section>
          )}
          {view === "expenses" && (
            <>
              <section className="panel op-panel">
                <h2>Submit an expense</h2>
                <p>
                  {actor.admin || actor.manager
                    ? "Your entry counts directly as approved. Proof is still required."
                    : "Super Admin or your Branch Manager must approve this expense before it counts in totals."}
                </p>
                <ActionForm kind="expense" label="Save expense">
                  <div className="form-grid">
                    {branchField}
                    <Input label="Title" name="title" />
                    <Input label="Amount (₹)" name="amount" type="number" />
                    <Input
                      label="Date"
                      name="date"
                      type="date"
                      value={new Intl.DateTimeFormat("en-CA", {
                        timeZone: "Asia/Kolkata",
                      }).format(new Date())}
                    />
                    <Input label="Payee" name="payee" />
                    <label>
                      Category
                      <select name="category">
                        {expenseCategories.map((c) => (
                          <option key={c} value={c}>
                            {expenseLabel(c)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label>
                      Payment method
                      <select name="paymentMethod">
                        <option>CASH</option>
                        <option>UPI</option>
                        <option>BANK_TRANSFER</option>
                      </select>
                    </label>
                    <label>
                      Payment status
                      <select name="status">
                        <option value="PAID">Paid</option>
                        <option value="PENDING">Not yet paid</option>
                      </select>
                    </label>
                    <label>
                      <span className="field-label-with-help">
                        Reference (optional)
                        <ReferenceHelp />
                      </span>
                      <input name="reference" maxLength={1000} />
                    </label>
                    <Input label="Notes" name="notes" required={false} />
                  </div>
                  <ProofField />
                </ActionForm>
              </section>
              <section className="panel op-panel">
                <h2>Expense history</h2>
                {expenses.map((e) => (
                  <div className="history-row" key={e.id}>
                    <strong>
                      {e.title} · {money(e.amount.toString())}
                    </strong>{" "}
                    <Badge status={e.approval} />
                    <small>
                      {e.date.toISOString().slice(0, 10)} · Payment:{" "}
                      {e.status.toLowerCase()}
                    </small>
                    {proofLink(e.proofId)}
                  </div>
                ))}
              </section>
            </>
          )}
          {view === "reports" && (
            <section className="panel op-panel">
              <h2>Branch day book</h2>
              {reportError && <p className="error">{reportError}</p>}
              <p>
                All statuses are shown. Only approved income and expenses affect
                totals. Venture filtering shows property income only.
              </p>
              <Form className="report-filters" action="/operations">
                {hidden("view", "reports")}
                <Input
                  label="From"
                  name="from"
                  type="date"
                  value={f.from}
                  required={false}
                />
                <Input
                  label="To"
                  name="to"
                  type="date"
                  value={f.to}
                  required={false}
                />
                <label>
                  Branch
                  <select name="branch" defaultValue={f.branch}>
                    <option value="">All accessible branches</option>
                    {branchOptions.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Member
                  <select name="member" defaultValue={f.member}>
                    <option value="">All accessible members</option>
                    {members.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} · {s.memberCode}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Venture
                  <select name="venture" defaultValue={f.venture}>
                    <option value="">All ventures & expenses</option>
                    {ventures.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select name="status" defaultValue={f.status}>
                    <option value="">All statuses</option>
                    <option>APPROVED</option>
                    <option>PENDING</option>
                    <option>REJECTED</option>
                  </select>
                </label>
                <button>Apply filters</button>
              </Form>
              <div className="stats">
                {["Income", "Expense", "Net"].map((type) => {
                  const total = rows
                    .filter(
                      (r) =>
                        r.status === "APPROVED" &&
                        (type === "Net" || r.type === type),
                    )
                    .reduce(
                      (s, r) =>
                        s +
                        (type === "Net" && r.type === "Expense" ? -1n : 1n) *
                          moneyValue(r.amount),
                      0n,
                    );
                  return (
                    <article className="stat" key={type}>
                      <span>Approved {type.toLowerCase()}</span>
                      <h2>{formatPaise(total)}</h2>
                    </article>
                  );
                })}
              </div>
              <div className="actions">
                <a href={`/reports/export?${query}&format=xlsx`}>
                  Download Excel
                </a>
                <a href={`/reports/export?${query}&format=pdf`}>Download PDF</a>
              </div>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      {[
                        "Date",
                        "Type",
                        "Description",
                        "Branch / member",
                        "Amount",
                        "Status",
                        "Reviewer / proof",
                      ].map((h) => (
                        <th key={h}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id}>
                        <td>{r.date}</td>
                        <td>{r.type}</td>
                        <td>
                          {r.description}
                          <small>{r.venture}</small>
                        </td>
                        <td>
                          {r.branch}
                          <small>{r.member}</small>
                        </td>
                        <td>{money(r.amount)}</td>
                        <td>
                          <Badge status={r.status} />
                        </td>
                        <td>
                          {r.reviewer}
                          {proofLink(r.proofId)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {!rows.length && <p>No entries match these filters.</p>}
            </section>
          )}
          {view === "team" && actor.admin && (
            <>
              <section className="panel op-panel">
                <h2>Sales hierarchy</h2>
                <p>
                  Lower position numbers are higher in the hierarchy. Levels are
                  editable; only individual users can be blocked.
                </p>
                <div className="inventory-grid">
                  {[
                    ...levels,
                    {
                      id: "",
                      name: "",
                      position: levels.length * 10 + 10,
                      key: null,
                    },
                  ].map((l) => (
                    <ActionForm
                      key={l.id || "new"}
                      kind="level"
                      label={l.id ? "Update level" : "Add level"}
                    >
                      {hidden("id", l.id)}
                      <Input label="Level name" name="name" value={l.name} />
                      <Input
                        label="Position"
                        name="position"
                        type="number"
                        value={String(l.position)}
                      />
                      {l.key === "BRANCH_MANAGER" && (
                        <small>
                          This level carries branch review responsibility.
                        </small>
                      )}
                    </ActionForm>
                  ))}
                </div>
              </section>
              <section className="panel op-panel">
                <h2>Team accounts</h2>
                <p>
                  Members sign in with their email and password. Unique member
                  IDs are created automatically.
                </p>
                {[null, ...members].map((s) => (
                  <details
                    key={s?.id || "new"}
                    className="team-details"
                    open={!s && f.agent === "add"}
                  >
                    <summary>
                      {s
                        ? `${s.name} · ${s.level?.name || s.role} · ${s.memberCode}${s.blocked ? " · BLOCKED" : ""}`
                        : "+ Add team member"}
                    </summary>
                    <ActionForm kind="staff" label="Save team account">
                      {hidden("id", s?.id || "")}
                      <div className="form-grid">
                        <Input label="Name" name="name" value={s?.name} />
                        <Input
                          label="Email for login"
                          name="email"
                          type="email"
                          value={s?.email}
                        />
                        <Input label="Mobile" name="phone" value={s?.phone} />
                        <Input
                          label="Password (12–128 characters; blank keeps current)"
                          name="password"
                          type="password"
                          required={!s?.passwordHash}
                        />
                        <label>
                          Level
                          <select
                            name="levelId"
                            defaultValue={
                              s?.levelId ||
                              levels.find((l) => l.key === "AGENT")?.id
                            }
                          >
                            {levels.map((l) => (
                              <option key={l.id} value={l.id}>
                                {l.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Parent branch
                          <select
                            name="branchId"
                            defaultValue={s?.branchId || ""}
                            required
                          >
                            <option value="">Choose branch</option>
                            {branches.map((b) => (
                              <option key={b.id} value={b.id}>
                                {b.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Reporting manager
                          <select
                            name="managerId"
                            defaultValue={s?.managerId || ""}
                          >
                            <option value="">None / top level</option>
                            {members
                              .filter((m) => m.id !== s?.id)
                              .map((m) => (
                                <option key={m.id} value={m.id}>
                                  {m.name} · {m.level?.name}
                                </option>
                              ))}
                          </select>
                        </label>
                      </div>
                    </ActionForm>
                    {s && (
                      <ActionForm
                        kind="blockStaff"
                        label={s.blocked ? "Unblock user" : "Block user"}
                      >
                        {hidden("id", s.id)}
                        {hidden("blocked", String(!s.blocked))}
                      </ActionForm>
                    )}
                  </details>
                ))}
              </section>
            </>
          )}
          {view === "profile" && !actor.admin && (
            <section className="panel op-panel">
              <h2>My profile</h2>
              <ActionForm kind="profile" label="Save profile">
                <Input label="Name" name="name" value={members[0]?.name} />
                <Input label="Mobile" name="phone" value={members[0]?.phone} />
                <Input
                  label="Current password (when changing password)"
                  name="currentPassword"
                  type="password"
                  required={false}
                />
                <Input
                  label="New password (optional, 12–128 characters)"
                  name="password"
                  type="password"
                  required={false}
                />
                <p>Changing your password signs out existing sessions.</p>
              </ActionForm>
            </section>
          )}
          {view === "activity" && (
            <section className="panel op-panel">
              <h2>{actor.admin ? "Organization" : "My"} activity</h2>
              <p>
                Latest 200 events. Approval history remains attached to each
                payment and expense.
              </p>
              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Person / role</th>
                      <th>Action</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {events.map((e) => (
                      <tr key={e.id}>
                        <td>
                          {e.createdAt.toLocaleString("en-IN", {
                            timeZone: "Asia/Kolkata",
                          })}
                        </td>
                        <td>
                          {e.actorName}
                          <small>{e.actorRole}</small>
                        </td>
                        <td>{e.action.replaceAll("_", " ")}</td>
                        <td>
                          {e.details}
                          <small>{e.targetId}</small>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
    </>
  );
}
