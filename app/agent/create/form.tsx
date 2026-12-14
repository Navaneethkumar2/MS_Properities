"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { createAgent } from "./actions";
type Option = { id: string; name: string; code?: string; cadre?: string };
export default function AgentCreateForm({ nextCode, branches, cadres, introducers }: { nextCode: string; branches: Option[]; cadres: Option[]; introducers: Option[] }) {
  const [result, action, pending] = useActionState(createAgent, {});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const router = useRouter();
  useEffect(() => {
    if (result.createdCode && !dialogRef.current?.open) dialogRef.current?.showModal();
  }, [result.createdCode]);
  useEffect(() => {
    if (!result.error || !result.field) return;
    const field = document.querySelector<HTMLElement>(`[name="${CSS.escape(result.field)}"]`);
    field?.focus();
    field?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [result.error, result.field]);
  const [introducedBy, setIntroducedBy] = useState("ADMIN");
  const introducedCadre = introducers.find(x => x.id === introducedBy)?.cadre || "—";
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    startTransition(() => action(new FormData(form)));
  }
  return <><form className="op-form agent-create-form" action={action} onSubmit={submit}><fieldset disabled={pending || Boolean(result.createdCode)}>
    <div className="form-grid">
      <label>Agent Code *<input value={nextCode} disabled aria-describedby="agent-code-help" /><small id="agent-code-help">Generated automatically when the agent is created.</small></label>
      <label>Branch *<select name="branchId" required defaultValue=""><option value="">Select Branch</option>{branches.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
    </div>
    <div className="agent-form-section"><div className="form-grid">
      <label>Name *<input name="name" required maxLength={1000} /></label>
      <label>Gender *<select name="gender" required defaultValue=""><option value="">Select Gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></label>
      <label>Date of Birth *<input name="dateOfBirth" type="date" max={today} required /></label>
      <label>Father/Guardian Name *<input name="guardianName" required maxLength={1000} /></label>
      <label>Join Date *<input name="joinDate" type="date" max={today} defaultValue={today} required /></label>
      <label>Cadre Name *<select name="levelId" required defaultValue=""><option value="">Select Cadre</option>{cadres.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      <label>Mobile Number *<input name="phone" type="tel" required maxLength={30} autoComplete="tel" /></label>
      <label>Password<input name="password" type="password" minLength={6} maxLength={128} autoComplete="new-password" /><small>Optional. Leave blank to create the agent without login access.</small></label>
      <div className="agent-form-spacer" aria-hidden="true" />
      <label>Address<textarea name="address" maxLength={1000} /></label>
      <label>City<input name="city" maxLength={1000} /></label>
      <label>Instagram ID<input name="instagramId" maxLength={1000} /></label>
      <label>PAN Card No *<input name="panNumber" required maxLength={10} /></label>
    </div></div>
    <div className="agent-form-section"><h2>Nominee Details</h2><div className="form-grid">
      <label>Nominee Name *<input name="nomineeName" required maxLength={1000} /></label>
      <label>Nominee Relation *<input name="nomineeRelation" required maxLength={1000} /></label>
      <label>Nominee Gender *<select name="nomineeGender" required defaultValue=""><option value="">Select Gender</option><option value="MALE">Male</option><option value="FEMALE">Female</option><option value="OTHER">Other</option></select></label>
    </div></div>
    <div className="agent-form-section"><h2>Agent documents</h2><div className="form-grid">
      <label>Agent Photo Upload<input name="photo" type="file" accept="image/jpeg,image/png" /></label>
      <label>Agent Application Upload<input name="application" type="file" accept="image/jpeg,image/png,application/pdf" /></label>
      <label>Aadhaar ID Proof Upload<input name="aadhaar" type="file" accept="image/jpeg,image/png,application/pdf" /></label>
      <label>PAN Card Upload<input name="panCopy" type="file" accept="image/jpeg,image/png,application/pdf" /></label>
    </div></div>
    <div className="agent-form-section"><h2>Bank Details (optional)</h2><div className="form-grid">
      <label>Account No<input name="accountNumber" inputMode="numeric" maxLength={20} /></label>
      <label>Bank Name<input name="bankName" maxLength={1000} /></label>
      <label>IFSC Code<input name="ifscCode" maxLength={11} /></label>
      <label>Bank Passbook Upload<input name="bankPassbook" type="file" accept="image/jpeg,image/png,application/pdf" /></label>
    </div></div>
    <div className="agent-form-section"><div className="form-grid">
      <label>Introduced By *<select name="introducedBy" required value={introducedBy} onChange={event => setIntroducedBy(event.target.value)}><option value="ADMIN">Admin</option>{introducers.map(x => <option key={x.id} value={x.id}>{x.code} - {x.name} ({x.cadre})</option>)}</select></label>
      <label>Introduced Cadre<input value={introducedCadre} readOnly aria-readonly="true" /></label>
    </div></div>
    <div className="agent-form-section"><div className="form-grid">
      <label>Status *<select name="status" defaultValue="active"><option value="active">Active</option><option value="inactive">Inactive</option></select></label>
    </div></div>
  </fieldset><small>Uploads accept JPEG, PNG or PDF files up to 5 MB each.</small>{result.error && <p className="error" role="alert">{result.error}</p>}<div className="page-form-actions"><button disabled={pending || Boolean(result.createdCode)}>{pending ? "Creating…" : "Create Agent"}</button></div></form>
  <dialog ref={dialogRef} aria-labelledby="agent-created-title" onClose={() => router.push("/agent/view")}>
    <div className="modal-heading"><h2 id="agent-created-title">Agent created successfully</h2></div>
    <p>The agent has been saved with code <strong>{result.createdCode}</strong>.</p>
    <div className="modal-footer"><Link className="button-link" href={`/agent/view?id=${encodeURIComponent(result.createdCode || "")}`}>View agent</Link><button type="button" className="secondary" onClick={() => dialogRef.current?.close()}>Search agents</button></div>
  </dialog></>;
}
