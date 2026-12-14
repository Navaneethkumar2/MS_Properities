'use server';
import { db } from '../../lib/db';
import { archivedPlotIds } from '../../lib/plot-archive';
import { nextAgentCode } from '../../lib/agent-code';
import { nextCustomerCode, nextCustomerReceiptId } from '../../lib/customer-identifiers';
import { requireActor, teamCookie } from '../../lib/team-auth';
import { hashCustomerPassword } from '../../lib/customer-auth';
import { canAccess, moneyValue, mobileKey } from '../../lib/operations-rules';
import { activeBooking, audit, blockPlot, notify, reviewers, reviewExpense, reviewPayment } from '../../lib/operations-service';
import { readProof } from '../../lib/proof';
import { text, expenseData } from '../../lib/validation';
import { paymentDate, validatePassword } from '../../lib/customer-rules';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { digest, verify } from '../../lib/auth';
import { redirect } from 'next/navigation';
import { CustomerIdentityDocumentKind, Gender, PaymentMethod, PurchaseType } from '../../generated/client';
export type OperationResult = { error?: string; field?: string; ok?: boolean; message?: string };
function refresh() { for (const path of ['/', '/operations', '/team', '/customer', '/customers']) revalidatePath(path); }
async function customerDocument(file: FormDataEntryValue | null, kind: CustomerIdentityDocumentKind) {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > 5 * 1024 * 1024) throw new Error('Customer uploads must be 5 MB or smaller.');
  const data = Buffer.from(await file.arrayBuffer());
  const jpeg = data.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  const png = data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const pdf = data.subarray(0, 5).toString() === '%PDF-';
  if (!jpeg && !png && !pdf) throw new Error('Customer documents must be JPEG, PNG or PDF files.');
  if (kind === CustomerIdentityDocumentKind.PHOTO && !jpeg && !png) throw new Error('Customer photo must be a JPEG or PNG image.');
  return { kind, name: file.name.replace(/[^a-zA-Z0-9._ -]/g, '_').slice(0, 150), mime: jpeg ? 'image/jpeg' : png ? 'image/png' : 'application/pdf', data };
}
export async function operation(_: OperationResult, form: FormData): Promise<OperationResult> {
  try {
    const actor = await requireActor(); const kind = text(form, 'kind');
    const proof = ['block','payment','expense','createCustomer','correctPayment'].includes(kind) ? await readProof(form) : null;
    const updatedCustomerDocuments = kind === 'customer' ? (await Promise.all([
      customerDocument(form.get('aadhaar'), CustomerIdentityDocumentKind.AADHAAR),
      customerDocument(form.get('photo'), CustomerIdentityDocumentKind.PHOTO),
      customerDocument(form.get('application'), CustomerIdentityDocumentKind.APPLICATION),
    ])).filter(Boolean) : [];
    const rawPassword = String(form.get('password') || '');
    const passwordHash = rawPassword ? await hashCustomerPassword(validatePassword(rawPassword)) : undefined;
    await db.$transaction(async tx => {
      // Lock and recheck the submitting account before any operation.
      if (!actor.admin) {
        await tx.$queryRaw`SELECT id FROM "Staff" WHERE id = ${actor.id} FOR UPDATE`;
        const latest = await tx.staff.findUnique({ where: { id: actor.id } });
        if (!latest || latest.blocked || latest.branchId !== actor.branchId || (latest.role === 'BRANCH_MANAGER') !== actor.manager) throw new Error('Account permissions changed. Sign in again.');
      }
      if (kind === 'block' || kind === 'payment') {
        const method = text(form, 'method');
        if (!['UPI','CASH','BANK_TRANSFER'].includes(method)) throw new Error('Choose UPI, Cash or Bank transfer.');
        const amount = text(form, 'amount'); moneyValue(amount);
        const date = paymentDate(text(form, 'date')); const reference = text(form, 'reference');
        const file = await tx.proof.create({ data: { ...proof!, uploadedBy: actor.key } });
        if (kind === 'block') {
          await blockPlot(tx, actor, { plotId: text(form, 'plotId'), branchId: text(form, 'branchId', true), name: text(form, 'name'), phone: text(form, 'phone'), discount: text(form, 'discount', true) || '0', amount, date, reference, method: method as 'UPI'|'CASH'|'BANK_TRANSFER', proofId: file.id });
        } else {
          if (!actor.admin) throw new Error('Only Super Admin can enter payments.');
          const b = await activeBooking(tx, actor, text(form, 'bookingId'));
          if (b.soldAt || b.plot.status === 'SOLD') throw new Error('This sale is already closed.');
          if (b.payments.some(p => p.initial && p.approval === 'PENDING')) throw new Error('Wait for the initial payment approval before submitting further payments.');
          const committed = b.payments.filter(p => p.approval !== 'REJECTED').reduce((s,p) => s + moneyValue(p.amount.toString()), 0n);
          if (committed + moneyValue(amount) > moneyValue(b.agreedPrice.toString())) throw new Error('Payment exceeds balance after pending submissions.');
          const p = await tx.payment.create({ data: { id: await nextCustomerReceiptId(tx), bookingId: b.id, branchId: b.branchId, amount, date, reference, method: method as 'UPI'|'CASH'|'BANK_TRANSFER', proofId: file.id, approval: 'APPROVED', submittedBy: actor.key, reviewedBy: actor.key, reviewedAt: new Date() } });
          await audit(tx, actor, 'PAYMENT_APPROVED_DIRECT', p.id);
        }
      } else if (kind === 'correctPayment') {
        if (!actor.admin) throw new Error('Only Super Admin can correct payments.');
        const paymentId = text(form, 'paymentId');
        const reason = text(form, 'reason');
        const method = text(form, 'method') as PaymentMethod;
        if (!new Set<PaymentMethod>([PaymentMethod.CASH, PaymentMethod.BANK_TRANSFER, PaymentMethod.CHEQUE, PaymentMethod.CARD, PaymentMethod.UPI]).has(method)) throw new Error('Choose a valid payment method.');
        const amount = text(form, 'amount'); moneyValue(amount);
        const date = paymentDate(text(form, 'date'));
        const reference = text(form, 'reference');
        const found = await tx.payment.findUnique({ where: { id: paymentId }, select: { bookingId: true } });
        if (!found) throw new Error('Payment no longer exists.');
        await tx.$queryRaw`SELECT id FROM "Booking" WHERE id = ${found.bookingId} FOR UPDATE`;
        const existing = await tx.payment.findUnique({ where: { id: paymentId }, include: { proof: true, booking: { include: { payments: true, plot: true } } } });
        if (!existing || existing.booking.soldAt) throw new Error('This payment cannot be corrected after the sale is completed.');
        const otherCommitted = existing.booking.payments.filter(item => item.id !== paymentId && item.approval !== 'REJECTED').reduce((sum, item) => sum + moneyValue(item.amount.toString()), 0n);
        if (otherCommitted + moneyValue(amount) > moneyValue(existing.booking.agreedPrice.toString())) throw new Error('Corrected payment exceeds the remaining balance.');
        const replacementPaymentId = await nextCustomerReceiptId(tx);
        await tx.paymentArchive.create({ data: {
          originalPaymentId: existing.id, replacementPaymentId, bookingId: existing.bookingId,
          amount: existing.amount, date: existing.date, method: existing.method, reference: existing.reference,
          approval: existing.approval, initial: existing.initial,
          proofName: existing.proof?.name, proofMime: existing.proof?.mime, proofData: existing.proof?.data,
          reason, archivedBy: actor.key,
        } });
        const replacementProof = await tx.proof.create({ data: { ...proof!, uploadedBy: actor.key } });
        const oldProofId = existing.proofId;
        await tx.payment.delete({ where: { id: existing.id } });
        await tx.payment.create({ data: {
          id: replacementPaymentId, bookingId: existing.bookingId, branchId: existing.branchId,
          amount, date, method, reference, proofId: replacementProof.id, initial: existing.initial,
          approval: 'APPROVED', submittedBy: actor.key, reviewedBy: actor.key, reviewedAt: new Date(),
          reviewNote: `Correction: ${reason}`,
        } });
        if (oldProofId) await tx.proof.delete({ where: { id: oldProofId } });
        await audit(tx, actor, 'PAYMENT_CORRECTED', replacementPaymentId, `${existing.id}: ${reason}`);
      } else if (kind === 'reviewPayment' || kind === 'reviewExpense') {
        const decision = text(form, 'decision'); if (decision !== 'APPROVED' && decision !== 'REJECTED') throw new Error('Invalid decision.');
        await (kind === 'reviewPayment' ? reviewPayment : reviewExpense)(tx, actor, text(form, 'id'), decision, text(form, 'note', true));
      } else if (kind === 'expense') {
        const values = expenseData(form); if (!actor.admin) { if (!actor.branchId) throw new Error('Assign a parent branch first.'); values.branchId = actor.branchId; }
        paymentDate(text(form, 'date'));
        const file = await tx.proof.create({ data: { ...proof!, uploadedBy: actor.key } });
        const approved = actor.admin || actor.manager;
        const expense = await tx.expense.create({ data: { ...values, proofId: file.id, submittedBy: actor.key, approval: approved ? 'APPROVED' : 'PENDING', reviewedBy: approved ? actor.key : null, reviewedAt: approved ? new Date() : null } });
        await audit(tx, actor, approved ? 'EXPENSE_APPROVED_DIRECT' : 'EXPENSE_SUBMITTED', expense.id);
        if (!approved) await notify(tx, await reviewers(tx, expense.branchId), `${actor.name} submitted expense “${expense.title}” for approval.`);
      } else if (kind === 'createCustomer') {
        if (!actor.admin) throw new Error('Use plot blocking to start a customer record.');
        const email = text(form, 'customerPortalEmail', true).toLowerCase() || null;
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email.');
        const customerPortalPassword = String(form.get('customerPortalPassword') || '');
        const customerPasswordHash = customerPortalPassword ? await hashCustomerPassword(validatePassword(customerPortalPassword)) : null;
        const key = mobileKey(text(form, 'phone'));
        const gender = text(form, 'gender') as Gender;
        if (!Object.values(Gender).includes(gender)) throw new Error('Choose a valid gender.');
        const paidBranchId = text(form, 'paidBranchId');
        const state = text(form, 'state');
        const agentId = text(form, 'agentId');
        const projectId = text(form, 'projectId');
        const plotId = text(form, 'plotId');
        const customerPricePerSqYard = text(form, 'customerPricePerSqYard');
        if (!/^\d{1,12}(\.\d{1,2})?$/.test(customerPricePerSqYard) || Number(customerPricePerSqYard) <= 0) throw new Error('Enter a valid price per square yard.');
        const purchaseType = text(form, 'purchaseType') as PurchaseType;
        if (!Object.values(PurchaseType).includes(purchaseType)) throw new Error('Choose a valid purchase type.');
        const bookingAmount = text(form, 'bookingAmount');
        if (!/^\d{1,12}(\.\d{1,2})?$/.test(bookingAmount) || Number(bookingAmount) <= 0) throw new Error('Enter a valid booking amount.');
        const bookingPayMode = text(form, 'bookingPayMode') as PaymentMethod;
        if (!new Set<PaymentMethod>([PaymentMethod.CASH, PaymentMethod.BANK_TRANSFER, PaymentMethod.CHEQUE, PaymentMethod.CARD, PaymentMethod.UPI]).has(bookingPayMode)) throw new Error('Choose a valid pay mode.');
        const paymentDateValue = paymentDate(text(form, 'paymentDate'));
        const paymentReference = text(form, 'paymentReference');
        const [branch, masterState, agent, aadhaar, photo, application] = await Promise.all([
          tx.branch.findFirst({ where: { id: paidBranchId, active: true } }),
          tx.masterState.findFirst({ where: { name: state, active: true } }),
          tx.staff.findFirst({ where: { id: agentId, role: 'AGENT', blocked: false } }),
          customerDocument(form.get('aadhaar'), CustomerIdentityDocumentKind.AADHAAR),
          customerDocument(form.get('photo'), CustomerIdentityDocumentKind.PHOTO),
          customerDocument(form.get('application'), CustomerIdentityDocumentKind.APPLICATION),
        ]);
        if (!branch) throw new Error('Choose an active paid branch.');
        if (!masterState) throw new Error('Choose an active state.');
        if (!agent) throw new Error('Choose an active agent.');
        await tx.$queryRaw`SELECT id FROM "Plot" WHERE id = ${plotId} FOR UPDATE`;
        const plot = await tx.plot.findFirst({ where: { id: plotId, ventureId: projectId }, include: { bookings: { where: { rejected: false } } } });
        if ((await archivedPlotIds()).has(plotId)) throw new Error('This plot is archived. Restore it before booking.');
        if (!plot || plot.status !== 'AVAILABLE' || plot.bookings.length) throw new Error('The selected plot is no longer available.');
        const sizeSqYards = plot.sizeSqYards ? Number(plot.sizeSqYards) : Number(plot.length) * Number(plot.width) / 9;
        const agreedPrice = (sizeSqYards * Number(customerPricePerSqYard)).toFixed(2);
        if (!Number.isFinite(Number(agreedPrice)) || Number(agreedPrice) <= 0 || Number(agreedPrice) > 999999999999) throw new Error('Calculated plot cost is invalid.');
        if (Number(bookingAmount) > Number(agreedPrice)) throw new Error('Booking amount cannot exceed plot cost.');
        const panNumber = text(form, 'panNumber', true).toUpperCase();
        if (panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) throw new Error('Enter a valid PAN number.');
        const c = await tx.customer.create({ data: {
          code: await nextCustomerCode(tx),
          name: text(form,'name'), email, phone: key, mobileKey: key, passwordHash: customerPasswordHash,
          guardianName: text(form, 'guardianName'), gender,
          joinDate: paymentDate(text(form, 'joinDate')), dateOfBirth: paymentDate(text(form, 'dateOfBirth')),
          paidBranchId, address1: text(form, 'address1'), address2: text(form, 'address2', true),
          city: text(form, 'city'), state, nomineeName: text(form, 'nomineeName'),
          nomineeRelation: text(form, 'nomineeRelation'), panNumber,
        } });
        const documents = [aadhaar, photo, application].filter(Boolean);
        if (documents.length) await tx.customerIdentityDocument.createMany({ data: documents.map(document => ({ ...document!, customerId: c.id })) });
        const booking = await tx.booking.create({ data: { customerId: c.id, plotId, activePlotId: plotId, agentId, branchId: paidBranchId, listedPrice: plot.price, agreedPrice, purchaseType, bookingAmount, bookingPayMode } });
        const paymentProof = await tx.proof.create({ data: { ...proof!, uploadedBy: actor.key } });
        const payment = await tx.payment.create({ data: {
          id: await nextCustomerReceiptId(tx), bookingId: booking.id, branchId: paidBranchId,
          amount: bookingAmount, date: paymentDateValue, method: bookingPayMode,
          reference: paymentReference, proofId: paymentProof.id, initial: true,
          approval: 'APPROVED', submittedBy: actor.key, reviewedBy: actor.key, reviewedAt: new Date(),
        } });
        await tx.plot.update({ where: { id: plotId }, data: { status: 'BOOKED' } });
        await audit(tx, actor, 'CUSTOMER_CREATED', c.id);
        await audit(tx, actor, 'CUSTOMER_PLOT_BOOKED', booking.id, `Plot ${plot.number}; ${purchaseType}`);
        await audit(tx, actor, 'PAYMENT_APPROVED_DIRECT', payment.id, 'Initial customer payment with proof');
      } else if (kind === 'blockCustomer') {
        if (!actor.admin) throw new Error('Only Super Admin can block customers.');
        const id = text(form,'id'); const blocked = text(form,'blocked') === 'true';
        await tx.customer.update({ where: { id }, data: { blocked } });
        await tx.customerSession.deleteMany({ where: { customerId: id } });
        await audit(tx, actor, blocked ? 'CUSTOMER_BLOCKED' : 'CUSTOMER_UNBLOCKED', id);
      } else if (kind === 'customer') {
        const id = text(form, 'id');
        await tx.$queryRaw`SELECT id FROM "Customer" WHERE id = ${id} FOR UPDATE`;
        const c = await tx.customer.findUnique({ where: { id }, include: { bookings: { where: { rejected: false } } } });
        if (!c || (!actor.admin && !c.bookings.some(b => canAccess(actor, { submittedBy: b.agentId ? `staff:${b.agentId}` : null, branchId: b.branchId })))) throw new Error('Customer not accessible.');
        // A linked agent can complete access, but cannot take over an already activated account.
        if (!actor.admin && c.passwordHash) throw new Error('Account is already active. The customer can change their password; contact Super Admin for resets.');
        const email = text(form, 'email', true).toLowerCase() || null;
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email.');
        const phone = mobileKey(text(form, 'phone'));
        const genderText = text(form, 'gender', true);
        const gender = genderText ? genderText as Gender : null;
        if (gender && !Object.values(Gender).includes(gender)) throw new Error('Choose a valid gender.');
        const joinDateText = text(form, 'joinDate', true);
        const dateOfBirthText = text(form, 'dateOfBirth', true);
        const paidBranchId = text(form, 'paidBranchId', true) || null;
        if (paidBranchId && !await tx.branch.findFirst({ where: { id: paidBranchId, active: true } })) throw new Error('Choose an active paid branch.');
        const panNumber = text(form, 'panNumber', true).toUpperCase();
        if (panNumber && !/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) throw new Error('Enter a valid PAN number.');
        await tx.customer.update({ where: { id }, data: {
          name: text(form, 'name'), email, phone, mobileKey: phone, passwordHash,
          guardianName: text(form, 'guardianName', true), gender,
          joinDate: joinDateText ? paymentDate(joinDateText) : null,
          dateOfBirth: dateOfBirthText ? paymentDate(dateOfBirthText) : null,
          paidBranchId, address1: text(form, 'address1', true), address2: text(form, 'address2', true),
          city: text(form, 'city', true), state: text(form, 'state', true),
          nomineeName: text(form, 'nomineeName', true), nomineeRelation: text(form, 'nomineeRelation', true), panNumber,
        } });
        for (const document of updatedCustomerDocuments) {
          await tx.customerIdentityDocument.upsert({
            where: { customerId_kind: { customerId: id, kind: document!.kind } },
            update: { name: document!.name, mime: document!.mime, data: document!.data },
            create: { ...document!, customerId: id },
          });
        }
        await tx.customerSession.deleteMany({ where: { customerId: id } });
        await audit(tx, actor, 'CUSTOMER_UPDATED', id);
      } else if (kind === 'deleteCustomer') {
        if (!actor.admin) throw new Error('Only Super Admin can delete customers.');
        const id = text(form, 'id');
        await tx.$queryRaw`SELECT id FROM "Customer" WHERE id = ${id} FOR UPDATE`;
        const customer = await tx.customer.findUnique({
          where: { id },
          include: { bookings: { include: { payments: { select: { proofId: true } }, registration: { select: { id: true } } } } },
        });
        if (!customer) throw new Error('Customer no longer exists.');
        if (customer.bookings.some(booking => booking.soldAt)) throw new Error('A customer with a completed sale cannot be deleted. Block the account instead.');
        const bookingIds = customer.bookings.map(booking => booking.id);
        const plotIds = customer.bookings.map(booking => booking.plotId);
        const proofIds = customer.bookings.flatMap(booking => booking.payments.map(payment => payment.proofId).filter((id): id is string => Boolean(id)));
        if (bookingIds.length) {
          await tx.registrationRecord.deleteMany({ where: { bookingId: { in: bookingIds } } });
          await tx.payment.deleteMany({ where: { bookingId: { in: bookingIds } } });
          if (proofIds.length) await tx.proof.deleteMany({ where: { id: { in: proofIds } } });
          await tx.booking.deleteMany({ where: { id: { in: bookingIds } } });
          await tx.plot.updateMany({ where: { id: { in: plotIds }, status: { not: 'SOLD' } }, data: { status: 'AVAILABLE' } });
        }
        await tx.customer.delete({ where: { id } });
        await audit(tx, actor, 'CUSTOMER_DELETED', id, `${customer.code} · ${customer.name}; released ${plotIds.length} plot(s)`);
      } else if (kind === 'sold') {
        if (!actor.admin) throw new Error('Only Super Admin can confirm a sale.');
        const b = await activeBooking(tx, actor, text(form, 'id'));
        const paid = b.payments.filter(p => p.approval === 'APPROVED').reduce((s,p) => s + moneyValue(p.amount.toString()), 0n);
        if (paid !== moneyValue(b.agreedPrice.toString()) || b.payments.some(p => p.approval === 'PENDING')) throw new Error('Approve full payment before confirming this sale.');
        if (b.soldAt) throw new Error('Sale already confirmed.');
        await tx.booking.update({ where: { id: b.id }, data: { soldAt: new Date(), soldBy: actor.key } });
        await tx.plot.update({ where: { id: b.plotId }, data: { status: 'SOLD' } });
        await audit(tx, actor, 'SALE_CONFIRMED', b.id);
        await notify(tx, [`customer:${b.customerId}`, ...(b.agentId ? [`staff:${b.agentId}`] : []), ...await reviewers(tx, b.branchId)], `Sale confirmed for plot ${b.plot.number}.`);
      } else if (kind === 'deleteCadre') {
        if (!actor.admin) throw new Error('Only Super Admin can manage the hierarchy.');
        const id = text(form, 'id');
        const cadre = await tx.hierarchyLevel.findUnique({ where: { id }, include: { _count: { select: { members: true } } } });
        if (!cadre) throw new Error('Cadre no longer exists.');
        if (cadre._count.members) throw new Error('This cadre is assigned to agents or staff. Reassign them or mark the cadre inactive.');
        await tx.hierarchyLevel.delete({ where: { id } });
        await audit(tx, actor, 'HIERARCHY_DELETED', id, cadre.name);
      } else if (kind === 'level' || kind === 'cadre') {
        if (!actor.admin) throw new Error('Only Super Admin can manage the hierarchy.');
        const id = text(form, 'id', true);
        const name = text(form, 'name');
        const existing = id ? await tx.hierarchyLevel.findUniqueOrThrow({ where: { id } }) : null;
        let position: number;
        let details = {};
        if (kind === 'cadre') {
          const percentage = text(form, 'percentage');
          const gap = text(form, 'gap');
          const status = text(form, 'status');
          const validPercent = (value: string) => /^\d{1,3}(\.\d{1,2})?$/.test(value) && Number(value) <= 100;
          if (!validPercent(percentage) || !validPercent(gap)) throw new Error('Enter percentages from 0 to 100 with up to two decimal places.');
          if (status !== 'active' && status !== 'inactive') throw new Error('Choose a valid status.');
          details = { percentage, gap, active: status === 'active' };
          const last = existing ? null : await tx.hierarchyLevel.aggregate({ _max: { position: true } });
          position = existing?.position ?? Math.min(100, (last?._max.position ?? 0) + 10);
        } else {
          position = Number(text(form, 'position'));
        }
        if (!Number.isInteger(position) || position < 1 || position > 100) throw new Error('Choose a position from 1 to 100.');
        const duplicate = await tx.hierarchyLevel.findUnique({ where: { name }, select: { id: true } });
        if (duplicate && duplicate.id !== id) throw new Error('A cadre with this name already exists.');
        const data = { name, position, ...details };
        const level = id ? await tx.hierarchyLevel.update({ where: { id }, data }) : await tx.hierarchyLevel.create({ data });
        const invalid = await tx.staff.findMany({ where: { managerId: { not: null } }, include: { level: true, manager: { include: { level: true } } } });
        if (invalid.some(s => s.level && s.manager?.level && s.manager.level.position >= s.level.position)) throw new Error('This order conflicts with existing reporting managers. Reassign those members first.');
        await audit(tx, actor, 'HIERARCHY_UPDATED', level.id, `${name}: position ${position}`);
      } else if (kind === 'staff') {
        if (!actor.admin) throw new Error('Only Super Admin can manage team accounts.');
        const id = text(form, 'id', true); const levelId = text(form, 'levelId'); const branchId = text(form, 'branchId');
        const level = await tx.hierarchyLevel.findUniqueOrThrow({ where: { id: levelId } });
        const managerId = text(form, 'managerId', true) || null;
        if (managerId) { const manager = await tx.staff.findUnique({ where: { id: managerId }, include: { level: true } }); if (!manager?.level || manager.id === id || manager.level.position >= level.position) throw new Error('Reporting manager must be in a higher hierarchy level.'); }
        const email = text(form, 'email').toLowerCase(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Enter a valid email.');
        const existing = id ? await tx.staff.findUniqueOrThrow({ where: { id }, include: { reports: { include: { level: true } } } }) : null;
        if (existing?.reports.some(r => r.level && r.level.position <= level.position)) throw new Error('Reassign direct reports before changing to this level.');
        if (!existing?.passwordHash && !passwordHash) throw new Error('Set a password for this team account.');
        const values = { name: text(form, 'name'), email, phone: mobileKey(text(form, 'phone')), branchId, levelId, managerId, role: level.key === 'BRANCH_MANAGER' ? 'BRANCH_MANAGER' as const : 'AGENT' as const, passwordHash };
        let memberCode: string | undefined;
        if (!id && values.role === 'AGENT') {
          await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('ms-properties-agent-code'))::text AS locked`;
          const codes = await tx.staff.findMany({ where: { memberCode: { startsWith: 'MSA', mode: 'insensitive' } }, select: { memberCode: true } });
          memberCode = nextAgentCode(codes.map(item => item.memberCode));
        }
        const staff = id ? await tx.staff.update({ where: { id }, data: values }) : await tx.staff.create({ data: { ...values, ...(memberCode ? { memberCode } : {}) } });
        await tx.staffSession.deleteMany({ where: { staffId: staff.id } });
        await audit(tx, actor, 'STAFF_UPDATED', staff.id);
      } else if (kind === 'blockStaff') {
        if (!actor.admin) throw new Error('Only Super Admin can block a user.');
        const id = text(form, 'id'); const blocked = text(form, 'blocked') === 'true';
        await tx.staff.update({ where: { id }, data: { blocked } });
        await tx.staffSession.deleteMany({ where: { staffId: id } });
        await audit(tx, actor, blocked ? 'STAFF_BLOCKED' : 'STAFF_UNBLOCKED', id);
      } else if (kind === 'profile') {
        if (actor.admin) throw new Error('Use administrator account settings.');
        const s = await tx.staff.findUniqueOrThrow({ where: { id: actor.id } });
        if (passwordHash && !verify(String(form.get('currentPassword') || ''), s.passwordHash || '')) throw new Error('Current password is incorrect.');
        await tx.staff.update({ where: { id: actor.id }, data: { name: text(form, 'name'), phone: mobileKey(text(form, 'phone')), passwordHash } });
        if (passwordHash) await tx.staffSession.deleteMany({ where: { staffId: actor.id } });
        await audit(tx, actor, 'PROFILE_UPDATED', actor.id);
      } else throw new Error('Unknown operation.');
    }, { timeout: 20000 });
    if (kind === 'level' || kind === 'cadre' || kind === 'deleteCadre') revalidatePath('/cadres/manage');
    refresh(); return { ok: true, message: 'Saved successfully.' };
  } catch (e) {
    const code = (e as { code?: string }).code;
    const error = code === 'P2002' ? 'This record conflicts with an existing mobile, email, reference or branch manager. Refresh and check the details.' : code === 'P2003' ? 'A linked record is missing or still in use.' : e instanceof Error ? e.message : 'Unable to save.';
    const prefixed = error.match(/^(\w+):/)?.[1];
    const mappings: [RegExp, string[]][] = [
      [/proof|JPEG|PNG|PDF/i, ['proof', 'aadhaar', 'photo', 'application']],
      [/PAN/i, ['panNumber']], [/email/i, ['email', 'customerPortalEmail']], [/mobile|phone/i, ['phone']],
      [/paid branch|parent branch/i, ['paidBranchId', 'branchId']], [/state/i, ['state']], [/agent/i, ['agentId']],
      [/plot/i, ['plotId']], [/price per square yard/i, ['customerPricePerSqYard']], [/purchase type/i, ['purchaseType']],
      [/booking amount/i, ['bookingAmount']], [/pay mode|payment method/i, ['bookingPayMode', 'method']],
      [/payment date/i, ['paymentDate', 'date']], [/reference/i, ['paymentReference', 'reference']],
      [/gender/i, ['gender']], [/password/i, ['password', 'customerPortalPassword']],
    ];
    const field = prefixed && form.has(prefixed) ? prefixed : mappings.find(([pattern]) => pattern.test(error))?.[1].find(name => form.has(name));
    return { error, field };
  }
}
export async function teamLogout() {
  const actor = await requireActor(); const store = await cookies(); const token = store.get(teamCookie)?.value;
  if (token) await db.staffSession.deleteMany({ where: { tokenHash: digest(token) } });
  await audit(db, actor, 'LOGOUT', actor.id); store.delete(teamCookie); redirect('/team');
}
