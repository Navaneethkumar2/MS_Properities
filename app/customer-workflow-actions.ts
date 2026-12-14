"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../lib/auth";
import { db } from "../lib/db";
import { customerBooking, approvedPaid } from "../lib/customer-workflows";
import { moneyValue } from "../lib/operations-rules";
import { paymentDate } from "../lib/customer-rules";
import { text } from "../lib/validation";
import { CustomerDocumentKind, PaymentMethod } from "../generated/client";

export type WorkflowResult = { ok?: boolean; error?: string };

async function upload(entry: FormDataEntryValue | null) {
  if (!(entry instanceof File) || !entry.size || entry.size > 5 * 1024 * 1024) throw new Error("Upload a JPEG, PNG or PDF file up to 5 MB.");
  const data = Buffer.from(await entry.arrayBuffer());
  const mime = data.subarray(0, 3).equals(Buffer.from([255,216,255])) ? "image/jpeg" : data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10])) ? "image/png" : data.subarray(0, 5).toString() === "%PDF-" ? "application/pdf" : "";
  if (!mime) throw new Error("Documents must be genuine JPEG, PNG or PDF files.");
  return { name: entry.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 150), mime, data };
}

const method = (value: string) => {
  if (!Object.values(PaymentMethod).includes(value as PaymentMethod)) throw new Error("Choose a valid payment method.");
  return value as PaymentMethod;
};

export async function updateReceipt(_: WorkflowResult, form: FormData): Promise<WorkflowResult> {
  try {
    await requireAdmin();
    const id = text(form, "paymentId");
    const amount = text(form, "amount"); moneyValue(amount);
    const payment = await db.payment.findUnique({ where: { id }, include: { booking: { include: { payments: true } } } });
    if (!payment) throw new Error("Receipt was not found.");
    const other = payment.booking.payments.filter(item => item.id !== id && item.approval !== "REJECTED").reduce((sum, item) => sum + moneyValue(item.amount.toString()), 0n);
    if (other + moneyValue(amount) > moneyValue(payment.booking.agreedPrice.toString())) throw new Error("The updated receipt would exceed the agreed plot price.");
    await db.payment.update({ where: { id }, data: { amount, date: paymentDate(text(form, "date")), method: method(text(form, "method")), reference: text(form, "reference") } });
    revalidatePath("/paymenthistory/updateReceipt");
    return { ok: true };
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to update receipt." }; }
}

export async function uploadAgreement(_: WorkflowResult, form: FormData): Promise<WorkflowResult> {
  try {
    await requireAdmin();
    const bookingId = text(form, "bookingId");
    for (const [field, kind] of [["page1", CustomerDocumentKind.AGREEMENT_PAGE_1], ["page2", CustomerDocumentKind.AGREEMENT_PAGE_2], ["page3", CustomerDocumentKind.AGREEMENT_PAGE_3]] as const) {
      const file = await upload(form.get(field));
      await db.customerDocument.upsert({ where: { bookingId_kind: { bookingId, kind } }, update: file, create: { bookingId, kind, ...file } });
    }
    revalidatePath("/sales/uploadAgreementDocuments");
    return { ok: true };
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to upload agreement." }; }
}

export async function saveRegistrationFee(_: WorkflowResult, form: FormData): Promise<WorkflowResult> {
  try {
    await requireAdmin();
    const bookingId = text(form, "bookingId");
    const booking = await db.booking.findUnique({ where: { id: bookingId }, include: { payments: true } });
    if (!booking) throw new Error("Customer booking was not found.");
    if (approvedPaid(booking) < Number(booking.agreedPrice)) throw new Error("Clear the plot balance before entering the registration fee.");
    const fee = text(form, "fee"); moneyValue(fee);
    await db.registrationRecord.upsert({ where: { bookingId }, update: { fee, method: method(text(form, "method")), paidDate: paymentDate(text(form, "paidDate")), branchId: text(form, "branchId") }, create: { bookingId, fee, method: method(text(form, "method")), paidDate: paymentDate(text(form, "paidDate")), branchId: text(form, "branchId") } });
    revalidatePath("/sales/registrationfeeentry");
    return { ok: true };
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to save registration fee." }; }
}

export async function uploadRegistrationReceipt(_: WorkflowResult, form: FormData): Promise<WorkflowResult> {
  try {
    await requireAdmin();
    const bookingId = text(form, "bookingId");
    if (!await db.registrationRecord.findUnique({ where: { bookingId } })) throw new Error("Enter the registration fee before uploading its receipt.");
    const file = await upload(form.get("receipt"));
    await db.customerDocument.upsert({ where: { bookingId_kind: { bookingId, kind: CustomerDocumentKind.REGISTRATION_RECEIPT } }, update: file, create: { bookingId, kind: CustomerDocumentKind.REGISTRATION_RECEIPT, ...file } });
    revalidatePath("/sales/showUploadReceiptForm");
    return { ok: true };
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to upload receipt." }; }
}

export async function uploadRegistrationDocument(_: WorkflowResult, form: FormData): Promise<WorkflowResult> {
  try {
    await requireAdmin();
    const bookingId = text(form, "bookingId");
    const registration = await db.registrationRecord.findUnique({ where: { bookingId } });
    if (!registration) throw new Error("Enter the registration fee before uploading registration documents.");
    const file = await upload(form.get("document"));
    await db.$transaction([
      db.registrationRecord.update({ where: { bookingId }, data: { passbookNumber: text(form, "passbookNumber"), documentNumber: text(form, "documentNumber"), registrationDate: paymentDate(text(form, "registrationDate")) } }),
      db.customerDocument.upsert({ where: { bookingId_kind: { bookingId, kind: CustomerDocumentKind.REGISTRATION_DOCUMENT } }, update: file, create: { bookingId, kind: CustomerDocumentKind.REGISTRATION_DOCUMENT, ...file } }),
    ]);
    revalidatePath("/sales/showUploadForm");
    return { ok: true };
  } catch (error) { return { error: error instanceof Error ? error.message : "Unable to upload registration document." }; }
}
