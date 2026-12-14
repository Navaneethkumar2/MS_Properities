'use client';
import { useActionState, useEffect, useRef, useState, useTransition } from 'react';
import { Ban, CheckCircle2, Pencil, Trash2 } from 'lucide-react';
import { deleteRecord, saveRecord, setStaffBlocked } from './actions';

export type StaffMember = { id: string; name: string; email: string; phone: string; blocked: boolean; role: 'BRANCH_MANAGER' | 'AGENT'; branchId: string | null };
type BranchOption = { id: string; name: string; code: string };
const roleLabel = (role: StaffMember['role']) => role === 'BRANCH_MANAGER' ? 'Branch manager' : 'Agent';

export default function StaffManagement({ staff, branches, initialBranch }: { staff: StaffMember[]; branches: BranchOption[]; initialBranch: string }) {
  const [branch, setBranch] = useState(initialBranch);
  const [accountStatus, setAccountStatus] = useState('all');
  const [role, setRole] = useState('all');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<{ record?: StaffMember } | null>(null);
  const [notice, setNotice] = useState('');
  const [pending, startTransition] = useTransition();
  const filtered = staff.filter(s => (accountStatus === 'all' || (accountStatus === 'blocked' ? s.blocked : !s.blocked)) && (branch === 'all' || (branch === 'unassigned' ? !s.branchId : s.branchId === branch)) && (role === 'all' || s.role === role) && `${s.name} ${s.email} ${s.phone}`.toLowerCase().includes(query.toLowerCase()));
  function changeBlocked(record: StaffMember) {
    const label = record.blocked ? 'Unblock' : 'Block';
    if (!confirm(`${label} ${record.name}? Their staff details and branch assignment will be kept.`)) return;
    startTransition(async () => {
      const result = await setStaffBlocked(record.id, !record.blocked);
      setNotice(result.error || `${record.name} ${record.blocked ? 'unblocked' : 'blocked'}.`);
    });
  }
  function remove(record: StaffMember) {
    if (!confirm(`Delete ${record.name}'s staff record and branch assignment? This cannot be undone.`)) return;
    startTransition(async () => {
      const result = await deleteRecord('staff', record.id);
      setNotice(result.error || 'Staff record deleted.');
    });
  }
  return <>
    <div className="staff-heading"><div><h2>Branch team</h2><p>Assign one manager and multiple agents to each branch.</p></div><button onClick={() => setEditor({})}>+ Add staff</button></div>
    {notice && <div role="status" className="notice">{notice}<button aria-label="Dismiss message" onClick={() => setNotice('')}>×</button></div>}
    <div className="toolbar staff-toolbar">
      <input aria-label="Search staff" placeholder="Search name, email or phone…" value={query} onChange={e => setQuery(e.target.value)} />
      <select aria-label="Filter staff by branch" value={branch} onChange={e => setBranch(e.target.value)}><option value="all">All branches</option><option value="unassigned">Unassigned</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}</select>
      <select aria-label="Filter staff by role" value={role} onChange={e => setRole(e.target.value)}><option value="all">All roles</option><option value="BRANCH_MANAGER">Branch managers</option><option value="AGENT">Agents</option></select><select aria-label="Filter staff by status" value={accountStatus} onChange={e => setAccountStatus(e.target.value)}><option value="all">All statuses</option><option value="active">Active</option><option value="blocked">Blocked</option></select><span className="muted">{filtered.length} staff</span>
    </div>
    <div className="table-scroll"><table><thead><tr><th>Name</th><th>Role</th><th>Branch</th><th>Contact details</th><th>Status</th><th>Actions</th></tr></thead><tbody>{filtered.map(s => <tr key={s.id}><td><strong>{s.name}</strong></td><td><span className={`badge ${s.role === 'BRANCH_MANAGER' ? 'reserved' : 'available'}`}>{roleLabel(s.role)}</span></td><td>{branches.find(b => b.id === s.branchId)?.name || 'Unassigned'}</td><td>{s.email}<small>{s.phone}</small></td><td><span className={`badge ${s.blocked ? 'blocked' : 'available'}`}>{s.blocked ? 'Blocked' : 'Active'}</span></td><td><div className="row-actions"><button disabled={pending} aria-label={`Edit or assign ${s.name}`} title="Edit / Assign" onClick={() => setEditor({ record: s })}><Pencil size={15} aria-hidden="true" /></button><button disabled={pending} className={s.blocked ? '' : 'danger'} aria-label={`${s.blocked ? 'Unblock' : 'Block'} ${s.name}`} title={s.blocked ? 'Unblock' : 'Block'} onClick={() => changeBlocked(s)}>{s.blocked ? <CheckCircle2 size={15} aria-hidden="true" /> : <Ban size={15} aria-hidden="true" />}</button><button disabled={pending} className="danger" aria-label={`Delete ${s.name}`} title="Delete" onClick={() => remove(s)}><Trash2 size={15} aria-hidden="true" /></button></div></td></tr>)}</tbody></table></div>
    {!filtered.length && <div className="empty"><h2>{staff.length ? 'No matching staff' : 'Build your branch team'}</h2><p>{staff.length ? 'Adjust your search or filters.' : 'Add a manager or agent, then choose their branch.'}</p></div>}
    <footer>Only the super admin can block or unblock staff. Blocking keeps their records and branch assignments. Staff sign-in is not yet available.</footer>
    {editor && <StaffEditor record={editor.record} branches={branches} branch={branch} close={() => setEditor(null)} saved={() => { setEditor(null); setNotice('Staff details and branch assignment saved.'); }} />}
  </>;
}
function StaffEditor({ record, branches, branch, close, saved }: { record?: StaffMember; branches: BranchOption[]; branch: string; close: () => void; saved: () => void }) {
  const [state, action, pending] = useActionState(saveRecord, {});
  const dialog = useRef<HTMLDialogElement>(null);
  const savedRef = useRef(saved);
  useEffect(() => { savedRef.current = saved; }, [saved]);
  useEffect(() => { dialog.current?.showModal(); }, []);
  useEffect(() => { if (state.ok) savedRef.current(); }, [state]);
  return <dialog ref={dialog} onCancel={event => { event.preventDefault(); if (!pending) close(); }} aria-labelledby="staff-dialog-title">
    <div className="modal-heading"><div><span className="eyebrow">BRANCH TEAM</span><h2 id="staff-dialog-title">{record ? 'Edit staff & assignment' : 'Add staff member'}</h2></div><button className="secondary" disabled={pending} aria-label="Close dialog" onClick={close}>×</button></div>
    {record?.blocked && <p className="error">This staff member is blocked. Editing their details does not unblock them.</p>}<form action={action}><input type="hidden" name="kind" value="staff" /><input type="hidden" name="id" value={record?.id || ''} /><fieldset disabled={pending}>
      <label>Full name<input name="name" required maxLength={1000} defaultValue={record?.name} autoComplete="name" /></label>
      <div className="form-grid"><label>Email address<input name="email" type="email" required maxLength={254} defaultValue={record?.email} autoComplete="email" /></label><label>Phone number<input name="phone" type="tel" required maxLength={30} defaultValue={record?.phone} autoComplete="tel" /></label></div>
      <div className="form-grid"><label>Role<select name="role" defaultValue={record?.role || 'AGENT'}><option value="AGENT">Agent</option><option value="BRANCH_MANAGER">Branch manager</option></select></label><label>Assigned branch<select name="branchId" defaultValue={record ? record.branchId || '' : branches.some(b => b.id === branch) ? branch : ''}><option value="">Unassigned</option>{branches.map(b => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}</select></label></div>
      <p className="hint">Each staff member belongs to one branch at a time. To replace a branch manager, first move the current manager to another branch or set them to Unassigned.</p>
    </fieldset>{state.error && <p className="error" role="alert">{state.error}</p>}<div className="modal-footer"><button type="button" className="secondary" disabled={pending} onClick={close}>Cancel</button><button disabled={pending}>{pending ? 'Saving…' : 'Save staff & assignment'}</button></div></form>
  </dialog>;
}
