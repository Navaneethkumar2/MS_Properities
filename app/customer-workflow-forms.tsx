"use client";

import { useActionState } from "react";
import { saveRegistrationFee, updateReceipt, uploadAgreement, uploadRegistrationDocument, uploadRegistrationReceipt, type WorkflowResult } from "./customer-workflow-actions";

function Status({ state }: { state: WorkflowResult }) { return state.error ? <p className="error" role="alert">{state.error}</p> : state.ok ? <p className="notice" role="status">Saved successfully.</p> : null; }

export function ReceiptUpdateForm({ payment }: { payment: { id: string; amount: string; date: string; method: string; reference: string } }) {
  const [state, action, pending] = useActionState(updateReceipt, {});
  return <form className="op-form" action={action}><input type="hidden" name="paymentId" value={payment.id}/><fieldset disabled={pending}><div className="form-grid"><label>Paid Amount *<input name="amount" type="number" min="0.01" step="0.01" required defaultValue={payment.amount}/></label><label>Paid Date *<input name="date" type="date" required defaultValue={payment.date}/></label><label>Payment Method *<select name="method" defaultValue={payment.method}><option value="CASH">Cash</option><option value="UPI">UPI</option><option value="BANK_TRANSFER">Bank Transfer</option><option value="CARD">Card</option><option value="CHEQUE">Cheque</option><option value="OTHER">Other</option></select></label><label>Receipt Reference *<input name="reference" required defaultValue={payment.reference}/></label></div></fieldset><Status state={state}/><div className="page-form-actions"><button disabled={pending}>{pending ? "Updating…" : "Update Receipt"}</button></div></form>;
}

export function AgreementUploadForm({ bookingId }: { bookingId: string }) {
  const [state, action, pending] = useActionState(uploadAgreement, {});
  return <form className="op-form" action={action}><input type="hidden" name="bookingId" value={bookingId}/><fieldset disabled={pending}><div className="form-grid"><label>Agreement Page 1 *<input name="page1" type="file" accept="image/jpeg,image/png,application/pdf" required/></label><label>Agreement Page 2 *<input name="page2" type="file" accept="image/jpeg,image/png,application/pdf" required/></label><label>Agreement Page 3 *<input name="page3" type="file" accept="image/jpeg,image/png,application/pdf" required/></label></div></fieldset><Status state={state}/><div className="page-form-actions"><button disabled={pending}>{pending ? "Uploading…" : "Upload Documents"}</button></div></form>;
}

export function RegistrationFeeForm({ bookingId, branches, branchId, today }: { bookingId: string; branches: { id: string; name: string }[]; branchId: string; today: string }) {
  const [state, action, pending] = useActionState(saveRegistrationFee, {});
  return <form className="op-form" action={action}><input type="hidden" name="bookingId" value={bookingId}/><fieldset disabled={pending}><div className="form-grid"><label>Registration Fee *<input name="fee" type="number" min="0.01" step="0.01" required/></label><label>Pay Mode *<select name="method" defaultValue="CASH"><option value="CASH">Cash</option><option value="BANK_TRANSFER">Bank Transfer</option><option value="CHEQUE">Cheque</option><option value="CARD">Card / Swipe</option><option value="UPI">UPI</option></select></label><label>Paid Date *<input name="paidDate" type="date" defaultValue={today} required/></label><label>Paid Branch *<select name="branchId" defaultValue={branchId}>{branches.map(branch=><option key={branch.id} value={branch.id}>{branch.name}</option>)}</select></label></div></fieldset><Status state={state}/><div className="page-form-actions"><button disabled={pending}>{pending ? "Saving…" : "Save Payment"}</button></div></form>;
}

export function RegistrationReceiptForm({ bookingId }: { bookingId: string }) {
  const [state, action, pending] = useActionState(uploadRegistrationReceipt, {});
  return <form className="op-form" action={action}><input type="hidden" name="bookingId" value={bookingId}/><fieldset disabled={pending}><label>Registration Fee Receipt *<input name="receipt" type="file" accept="image/jpeg,image/png,application/pdf" required/></label></fieldset><Status state={state}/><div className="page-form-actions"><button disabled={pending}>{pending ? "Uploading…" : "Upload Receipt"}</button></div></form>;
}

export function RegistrationDocumentForm({ bookingId, today }: { bookingId: string; today: string }) {
  const [state, action, pending] = useActionState(uploadRegistrationDocument, {});
  return <form className="op-form" action={action}><input type="hidden" name="bookingId" value={bookingId}/><fieldset disabled={pending}><div className="form-grid"><label>Passbook No *<input name="passbookNumber" required/></label><label>Document Number *<input name="documentNumber" required/></label><label>Registration Date *<input name="registrationDate" type="date" defaultValue={today} required/></label><label>Registration Documents *<input name="document" type="file" accept="image/jpeg,image/png,application/pdf" required/></label></div></fieldset><Status state={state}/><div className="page-form-actions"><button disabled={pending}>{pending ? "Uploading…" : "Upload"}</button></div></form>;
}
