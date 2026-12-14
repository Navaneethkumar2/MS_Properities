"use client";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { Pencil, Trash2 } from "lucide-react";
import { deleteRecord, saveRecord } from "./actions";
import {
  expenseCategories,
  expenseStatuses,
  paymentMethods,
  expenseLabel,
  toPaise,
  formatPaise,
} from "../lib/expense-options";
import ReferenceHelp from "./reference-help";

export type ExpenseRecord = {
  id: string;
  branchId: string;
  title: string;
  category: (typeof expenseCategories)[number];
  amount: string;
  date: string;
  payee: string;
  status: (typeof expenseStatuses)[number];
  paymentMethod: (typeof paymentMethods)[number];
  reference: string;
  notes: string;
};
type BranchOption = { id: string; name: string; code: string };
const displayDate = (value: string) =>
  new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T00:00:00Z`));
function today() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}
export default function ExpenseManagement({
  expenses,
  branches,
  initialBranch,
}: {
  expenses: ExpenseRecord[];
  branches: BranchOption[];
  initialBranch: string;
}) {
  const [branch, setBranch] = useState(initialBranch);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [editor, setEditor] = useState<{ record?: ExpenseRecord } | null>(null);
  const [notice, setNotice] = useState("");
  const [pending, startTransition] = useTransition();
  const invalidRange = Boolean(from && to && from > to);
  const filtered = invalidRange
    ? []
    : expenses.filter(
        (e) =>
          (branch === "all" || e.branchId === branch) &&
          (category === "all" || e.category === category) &&
          (status === "all" || e.status === status) &&
          (!from || e.date >= from) &&
          (!to || e.date <= to) &&
          `${e.title} ${e.payee} ${e.reference} ${e.notes}`
            .toLowerCase()
            .includes(query.toLowerCase()),
      );
  const total = filtered.reduce((sum, e) => sum + toPaise(e.amount), 0n);
  const paid = filtered
    .filter((e) => e.status === "PAID")
    .reduce((sum, e) => sum + toPaise(e.amount), 0n);
  function remove(record: ExpenseRecord) {
    if (
      !confirm(
        `Delete expense “${record.title}” (${formatPaise(toPaise(record.amount))})? This cannot be undone.`,
      )
    )
      return;
    startTransition(async () => {
      const result = await deleteRecord("expense", record.id);
      setNotice(result.error || "Expense deleted.");
    });
  }
  function reset() {
    setBranch("all");
    setCategory("all");
    setStatus("all");
    setQuery("");
    setFrom("");
    setTo("");
  }
  return (
    <>
      <div className="staff-heading">
        <div>
          <h2>Expense register</h2>
          <p>
            {branches.find((b) => b.id === branch)?.name || "All branches"} ·
            amounts in INR
          </p>
        </div>
        <button disabled={!branches.length} onClick={() => setEditor({})}>
          + Add expense
        </button>
      </div>
      {notice && (
        <div role="status" className="notice">
          {notice}
          <button aria-label="Dismiss message" onClick={() => setNotice("")}>
            ×
          </button>
        </div>
      )}
      <div className="expense-filters">
        <label>
          Search
          <input
            placeholder="Title, payee or reference…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Branch
          <select value={branch} onChange={(e) => setBranch(e.target.value)}>
            <option value="all">All branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Category
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {expenseCategories.map((c) => (
              <option key={c} value={c}>
                {expenseLabel(c)}
              </option>
            ))}
          </select>
        </label>
        <label>
          Payment status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            {expenseStatuses.map((s) => (
              <option key={s} value={s}>
                {expenseLabel(s)}
              </option>
            ))}
          </select>
        </label>
        <label>
          From date
          <input
            type="date"
            min="1900-01-01"
            max="9999-12-31"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <label>
          To date
          <input
            type="date"
            min={from || "1900-01-01"}
            max="9999-12-31"
            value={to}
            onChange={(e) => setTo(e.target.value)}
          />
        </label>
        <button className="secondary" onClick={reset}>
          Clear filters
        </button>
      </div>
      {invalidRange && (
        <p role="alert" className="error">
          From date must be on or before To date.
        </p>
      )}
      <div className="expense-summary">
        <article>
          <small>Total expenses</small>
          <strong>{formatPaise(total)}</strong>
        </article>
        <article>
          <small>Paid</small>
          <strong>{formatPaise(paid)}</strong>
        </article>
        <article>
          <small>Pending</small>
          <strong>{formatPaise(total - paid)}</strong>
        </article>
        <article>
          <small>Matching records</small>
          <strong>{filtered.length}</strong>
        </article>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Date / Branch</th>
              <th>Expense / Category</th>
              <th>Payee / Reference</th>
              <th>Amount</th>
              <th>Payment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e) => (
              <tr key={e.id}>
                <td>
                  {displayDate(e.date)}
                  <small>
                    {branches.find((b) => b.id === e.branchId)?.name}
                  </small>
                </td>
                <td>
                  <strong>{e.title}</strong>
                  <small>{expenseLabel(e.category)}</small>
                  {e.notes && <small className="note">{e.notes}</small>}
                </td>
                <td>
                  {e.payee}
                  <small>{e.reference || "No reference"}</small>
                </td>
                <td>
                  <strong>{formatPaise(toPaise(e.amount))}</strong>
                </td>
                <td>
                  <span
                    className={`badge ${e.status === "PAID" ? "available" : "reserved"}`}
                  >
                    {expenseLabel(e.status)}
                  </span>
                  <small className="payment-method">
                    {expenseLabel(e.paymentMethod)}
                  </small>
                </td>
                <td>
                  <div className="row-actions">
                    <button aria-label={`Edit ${e.title}`} title="Edit" onClick={() => setEditor({ record: e })}>
                      <Pencil size={15} aria-hidden="true" />
                    </button>
                    <button
                      className="danger"
                      disabled={pending}
                      aria-label={`Delete ${e.title}`}
                      title="Delete"
                      onClick={() => remove(e)}
                    >
                      <Trash2 size={15} aria-hidden="true" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!filtered.length && (
        <div className="empty">
          <h2>
            {!branches.length
              ? "Create a branch first"
              : expenses.length
                ? "No matching expenses"
                : "Start tracking branch expenses"}
          </h2>
          <p>
            {!branches.length
              ? "Add a branch before recording its expenses."
              : expenses.length
                ? "Adjust your filters or add a new expense."
                : "Record rent, salaries, utilities and other branch costs."}
          </p>
        </div>
      )}
      <footer>
        Totals reflect the current filters. Paid and pending refer to the full
        expense amount; partial payments are not tracked.
      </footer>
      {editor && (
        <ExpenseEditor
          record={editor.record}
          branches={branches}
          branch={branch}
          close={() => setEditor(null)}
          saved={() => {
            setEditor(null);
            setNotice("Expense saved successfully.");
          }}
        />
      )}
    </>
  );
}
function ExpenseEditor({
  record,
  branches,
  branch,
  close,
  saved,
}: {
  record?: ExpenseRecord;
  branches: BranchOption[];
  branch: string;
  close: () => void;
  saved: () => void;
}) {
  const [state, action, pending] = useActionState(saveRecord, {});
  const dialog = useRef<HTMLDialogElement>(null);
  const savedRef = useRef(saved);
  useEffect(() => {
    savedRef.current = saved;
  }, [saved]);
  useEffect(() => {
    dialog.current?.showModal();
  }, []);
  useEffect(() => {
    if (state.ok) savedRef.current();
  }, [state]);
  return (
    <dialog
      ref={dialog}
      aria-labelledby="expense-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) close();
      }}
    >
      <div className="modal-heading">
        <div>
          <span className="eyebrow">BRANCH EXPENSES</span>
          <h2 id="expense-dialog-title">
            {record ? "Edit expense" : "Add expense"}
          </h2>
        </div>
        <button
          className="secondary"
          disabled={pending}
          aria-label="Close dialog"
          onClick={close}
        >
          ×
        </button>
      </div>
      <form action={action}>
        <input type="hidden" name="kind" value="expense" />
        <input type="hidden" name="id" value={record?.id || ""} />
        <fieldset disabled={pending}>
          <div className="form-grid">
            <label>
              Branch
              <select
                required
                name="branchId"
                defaultValue={
                  record?.branchId || (branch !== "all" ? branch : "")
                }
              >
                <option value="" disabled>
                  Select a branch
                </option>
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.code})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Expense date
              <input
                required
                type="date"
                name="date"
                min="1900-01-01"
                max="9999-12-31"
                defaultValue={record?.date || today()}
              />
            </label>
          </div>
          <label>
            Expense title
            <input
              required
              name="title"
              maxLength={1000}
              placeholder="e.g. November office rent"
              defaultValue={record?.title}
            />
          </label>
          <div className="form-grid">
            <label>
              Category
              <select
                name="category"
                defaultValue={record?.category || "OTHER"}
              >
                {expenseCategories.map((c) => (
                  <option key={c} value={c}>
                    {expenseLabel(c)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Amount (₹)
              <input
                required
                name="amount"
                type="number"
                step="0.01"
                min="0.01"
                max="999999999999"
                defaultValue={record?.amount}
              />
            </label>
          </div>
          <label>
            Payee / Vendor
            <input
              required
              name="payee"
              maxLength={1000}
              defaultValue={record?.payee}
              placeholder="Person or company to be paid"
            />
          </label>
          <div className="form-grid">
            <label>
              Payment status
              <select name="status" defaultValue={record?.status || "PENDING"}>
                {expenseStatuses.map((s) => (
                  <option key={s} value={s}>
                    {expenseLabel(s)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Payment method (actual or planned)
              <select
                name="paymentMethod"
                defaultValue={record?.paymentMethod || "BANK_TRANSFER"}
              >
                {paymentMethods.map((m) => (
                  <option key={m} value={m}>
                    {expenseLabel(m)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label>
            <span className="field-label-with-help">
              Invoice / Payment reference (optional)
              <ReferenceHelp />
            </span>
            <input
              name="reference"
              maxLength={1000}
              defaultValue={record?.reference}
            />
          </label>
          <label>
            Notes (optional)
            <textarea
              name="notes"
              maxLength={1000}
              defaultValue={record?.notes}
            />
          </label>
        </fieldset>
        {state.error && (
          <p className="error" role="alert">
            {state.error}
          </p>
        )}
        <div className="modal-footer">
          <button
            type="button"
            className="secondary"
            disabled={pending}
            onClick={close}
          >
            Cancel
          </button>
          <button disabled={pending}>
            {pending ? "Saving…" : "Save expense"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
