"use client";
import Link from "next/link";
import { Archive, Eye, EyeOff, Pencil, Trash2 } from "lucide-react";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import ExpenseManagement, { type ExpenseRecord } from "./expense-management";
import StaffManagement, { type StaffMember } from "./staff-management";
import { deleteRecord, login, saveRecord } from "./actions";
type Plot = {
  id: string;
  ventureId: string;
  number: string;
  length: string;
  width: string;
  price: string;
  north: string;
  south: string;
  east: string;
  west: string;
  status: string;
  notes: string;
  hasBookingHistory: boolean;
  archived: boolean;
};
type Branch = {
  id: string;
  deletionReason: string | null;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};
type Venture = {
  id: string;
  branchId: string | null;
  name: string;
  code: string;
  location: string;
  description: string;
  plots: Plot[];
};
const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
export function Login() {
  const [state, action, pending] = useActionState(login, {});
  const [showPassword, setShowPassword] = useState(false);
  return (
    <div className="login">
      <section className="login-form">
        <img
          className="auth-brand-logo"
          src="/marketing/nav-logo.webp"
          alt="MS Properties"
        />
        <h1>Let&apos;s Login</h1>
        <form action={action}>
          <Field
            name="email"
            label="Username or Email"
            type="text"
            placeholder="Enter your username or email"
            autoComplete="username"
          />
          <label>
            Password <span className="req-star" aria-hidden="true">*</span>
            <span className="password-field">
              <input
                required
                maxLength={1000}
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
              <button
                className="password-toggle"
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
              </button>
            </span>
          </label>
          {state.error && (
            <p className="error" role="alert">
              {state.error}
            </p>
          )}
          <button disabled={pending}>
            {pending ? "Signing in…" : "LOGIN"}
          </button>
        </form>
        <div className="auth-links">
          <Link href="/team">Team sign in</Link>
          <span aria-hidden="true">·</span>
          <Link href="/customer">Customer portal</Link>
        </div>
      </section>
    </div>
  );
}
function Field({
  label,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label>
      {label} <span className="req-star" aria-hidden="true">*</span>
      <input required maxLength={1000} {...props} />
    </label>
  );
}
export default function Workspace({
  ventures,
  branches,
  staff,
  expenses,
  plotsOnly = false,
}: {
  plotsOnly?: boolean;
  ventures: Venture[];
  branches: Branch[];
  staff: StaffMember[];
  expenses: ExpenseRecord[];
}) {
  const [expenseBranch, setExpenseBranch] = useState("all");
  const [staffBranch, setStaffBranch] = useState("all");
  const [selected, select] = useState("all");
  const [query, search] = useState("");
  const [status, filter] = useState("ALL");
  const [tab, setTab] = useState<
    "plots" | "ventures" | "branches" | "staff" | "expenses"
  >("plots");
  const [editing, edit] = useState<{
    kind: "plot" | "venture" | "branch";
    record?: Plot | Venture | Branch;
  } | null>(null);
  const [notice, setNotice] = useState("");
  const [pending, start] = useTransition();
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const ventureId = params.get("venture");
    if (ventureId && ventures.some((venture) => venture.id === ventureId)) {
      select(ventureId);
      setTab("plots");
    } else if (!plotsOnly && params.get("view") === "branches") {
      setTab("branches");
      select("all");
    }
  }, [ventures, plotsOnly]);
  const allPlots = ventures.flatMap((v) =>
    v.plots.map((p) => ({ ...p, ventureName: v.name, code: v.code })),
  );
  const venture = ventures.find((v) => v.id === selected);
  const scoped = allPlots.filter(
    (p) => selected === "all" || p.ventureId === selected,
  );
  const filteredBranches = branches.filter((b) =>
    `${b.name} ${b.code} ${b.address} ${b.city} ${b.state} ${b.postalCode} ${b.country}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  );
  const plots = scoped.filter(
    (p) =>
      (status === "ARCHIVED" ? p.archived : !p.archived && (status === "ALL" || p.status === status)) &&
      `${p.number} ${p.ventureName} ${p.code}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function remove(kind: string, id: string) {
    if (!confirm(`Delete this ${kind}? This cannot be undone.`)) return;
    start(async () => {
      const result = await deleteRecord(kind, id);
      setNotice(result.error || "Record deleted.");
      if (kind === "venture" && result.ok && selected === id) select("all");
    });
  }
  return (
    <>
      <div className="page-title">
          <div>
            <h1>
              {plotsOnly ? "Plots" : tab === "expenses"
                ? "Branch expenses"
                : tab === "staff"
                  ? "Branch managers & agents"
                  : tab === "branches"
                    ? "Company branches"
                    : venture?.name || "Dashboard"}
            </h1>
            {venture?.description && <p>{venture.description}</p>}
          </div>
          <div className="actions">
            {!plotsOnly && <>
              <button
                className="secondary"
                onClick={() => edit({ kind: "branch" })}
              >
                + New branch
              </button>
              <button
                className="secondary"
                onClick={() => edit({ kind: "venture", record: venture })}
              >
                {venture ? "Edit venture" : "+ New venture"}
              </button>
            </>}
            {ventures.length ? (
              <Link
                className="button-link"
                href={`/plots/create${selected !== "all" ? `?venture=${encodeURIComponent(selected)}` : ""}`}
              >
                + Add plot
              </Link>
            ) : (
              <button disabled>+ Add plot</button>
            )}
          </div>
        </div>
        {!plotsOnly && tab === "plots" && selected === "all" && (
          <section className="stats">
            <Stat
              label={venture ? "Venture code" : "Total ventures"}
              value={venture?.code || ventures.length}
              foot="Your property portfolio"
            />
            <Stat
              label="Total plots"
              value={scoped.length}
              foot={`${scoped.filter((p) => p.status === "SOLD").length} sold · ${scoped.filter((p) => p.status === "BOOKED").length} booked · ${scoped.filter((p) => p.status === "BLOCKED").length} blocked`}
            />
            <Stat
              label="Available plots"
              value={scoped.filter((p) => p.status === "AVAILABLE").length}
              foot="Ready for a new beginning"
            />
            <Stat
              label="Available inventory value"
              value={money(
                scoped
                  .filter((p) => p.status === "AVAILABLE")
                  .reduce((sum, p) => sum + Number(p.price), 0),
              )}
              foot="Total asking price · INR"
            />
          </section>
        )}
        {notice && (
          <div role="status" className="notice">
            {notice}
            <button onClick={() => setNotice("")} aria-label="Dismiss">
              ×
            </button>
          </div>
        )}
        <section className="panel">
          {tab === "expenses" ? (
            <ExpenseManagement
              key={expenseBranch}
              expenses={expenses}
              branches={branches}
              initialBranch={expenseBranch}
            />
          ) : tab === "staff" ? (
            <StaffManagement
              key={staffBranch}
              staff={staff}
              branches={branches}
              initialBranch={staffBranch}
            />
          ) : (
            <>
              {!plotsOnly && <div className="panel-top">
                <div className="tabs">
                  <button
                    className={tab === "plots" ? "chosen" : ""}
                    onClick={() => setTab("plots")}
                  >
                    Plot inventory <span>{scoped.length}</span>
                  </button>
                  <button
                    className={tab === "ventures" ? "chosen" : ""}
                    onClick={() => setTab("ventures")}
                  >
                    Ventures <span>{ventures.length}</span>
                  </button>
                  <button
                    className={tab === "branches" ? "chosen" : ""}
                    onClick={() => {
                      setTab("branches");
                      search("");
                    }}
                  >
                    Branches <span>{branches.length}</span>
                  </button>
                </div>
                <span className="muted">
                  {tab === "branches"
                    ? "All branches"
                    : venture?.code || "All ventures"}
                </span>
              </div>}
              <div className="toolbar">
                {plotsOnly && (
                  <select aria-label="Filter by project" value={selected} onChange={event => select(event.target.value)}>
                    <option value="all">All projects</option>
                    {ventures.map(project => <option key={project.id} value={project.id}>{project.name}</option>)}
                  </select>
                )}
                <input
                  aria-label="Search records"
                  placeholder={
                    tab === "branches"
                      ? "Search branch name, code or address…"
                      : tab === "plots"
                        ? "Search plot number or venture…"
                        : "Search ventures…"
                  }
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
                {tab === "plots" && (
                  <select
                    aria-label="Filter plot status"
                    value={status}
                    onChange={(e) => filter(e.target.value)}
                  >
                    <option value="ALL">All statuses</option>
                    <option value="AVAILABLE">Available</option>
                    <option value="BOOKED">Booked</option>
                    <option value="BLOCKED">Blocked</option>
                    <option value="SOLD">Sold</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                )}
                <span className="muted">
                  {tab === "branches"
                    ? filteredBranches.length
                    : tab === "plots"
                      ? plots.length
                      : ventures.filter((v) =>
                        `${v.name} ${v.code} ${v.location}`
                          .toLowerCase()
                          .includes(query.toLowerCase()),
                      ).length}{" "}
                  records
                </span>
              </div>
              {venture && tab === "plots" && (
                <section
                  className="plot-overview"
                  aria-label="Venture plot statuses"
                >
                  <div className="plot-overview-heading">
                    <div>
                      <h2>{venture.name} · Plot status overview</h2>
                      <p>Select a plot to update its details or status.</p>
                    </div>
                    <div className="plot-status-counts">
                      <button
                        className="secondary"
                        aria-pressed={status === "ALL"}
                        onClick={() => filter("ALL")}
                      >
                        All {scoped.length}
                      </button>
                      {(
                        ["AVAILABLE", "BOOKED", "BLOCKED", "SOLD"] as const
                      ).map((value) => (
                        <button
                          key={value}
                          className={`badge ${value.toLowerCase()}`}
                          aria-pressed={status === value}
                          onClick={() => filter(value)}
                        >
                          {value.toLowerCase()}{" "}
                          {scoped.filter((p) => p.status === value).length}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="plot-status-grid">
                    {plots.map((p) => (
                      <Link
                        className={`plot-status-card ${p.status.toLowerCase()}`}
                        key={p.id}
                        href={`/plots/edit/${p.id}`}
                        aria-label={`Edit plot ${p.number}, ${p.status.toLowerCase()}`}
                      >
                        <strong>{p.number}</strong>
                        <span>{p.status.toLowerCase()}</span>
                        <small>
                          {p.length} × {p.width} ft
                        </small>
                      </Link>
                    ))}
                  </div>
                </section>
              )}
              {tab === "branches" ? (
                <div className="venture-grid">
                  {filteredBranches.map((b) => (
                    <article className="venture-card" key={b.id}>
                      <span className="venture-code">{b.code}</span>
                      <h2>{b.name}</h2>
                      <address className="branch-address">
                        {b.address}
                        <br />
                        {b.city}, {b.state} {b.postalCode}
                        <br />
                        {b.country}
                      </address>
                      <p className="branch-team-summary">
                        <strong>Manager:</strong>{" "}
                        {staff.find(
                          (s) =>
                            s.branchId === b.id &&
                            s.role === "BRANCH_MANAGER",
                        )?.name || "Not assigned"}
                        {staff.some(
                          (s) =>
                            s.branchId === b.id &&
                            s.role === "BRANCH_MANAGER" &&
                            s.blocked,
                        ) && " (Blocked)"}
                        <br />
                        {
                          staff.filter(
                            (s) => s.branchId === b.id && s.role === "AGENT",
                          ).length
                        }{" "}
                        agents
                      </p>
                      <div className="branch-card-actions">
                        <div className="branch-primary-actions">
                          <button
                            className="secondary"
                            onClick={() => {
                              window.location.href =
                                "/operations?view=expenses";
                            }}
                          >
                            View expenses
                          </button>
                          <button
                            className="secondary"
                            onClick={() => {
                              window.location.href = "/operations?view=team";
                            }}
                          >
                            Manage team
                          </button>
                          <button
                            className="secondary"
                            onClick={() =>
                              edit({ kind: "branch", record: b })
                            }
                          >
                            Edit branch
                          </button>
                        </div>
                        <div className="branch-delete-action">
                          <button
                            disabled={pending || Boolean(b.deletionReason)}
                            title={b.deletionReason || "Delete branch"}
                            onClick={() => remove("branch", b.id)}
                          >
                            Delete branch
                          </button>
                          {b.deletionReason && <small>{b.deletionReason}</small>}
                        </div>
                      </div>
                    </article>
                  ))}
                  {!filteredBranches.length && (
                    <Empty
                      title={
                        branches.length
                          ? "No matching branches"
                          : "Add your first branch"
                      }
                      text={
                        branches.length
                          ? "Try a different name, code or address."
                          : "Use New branch to create an office and its address."
                      }
                    />
                  )}
                </div>
              ) : tab === "plots" ? (
                <div className="table-scroll">
                  <table>
                    <thead>
                      <tr>
                        <th>{plotsOnly ? "Plot / Project" : "Plot / Venture"}</th>
                        <th>Four-side boundaries</th>
                        <th>Asking price</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {plots.map((p) => (
                        <tr key={p.id}>
                          <td>
                            <strong className="plot-number">
                              {p.number}
                            </strong>
                            <small>{p.ventureName}</small>
                          </td>
                          <td>
                            <div className="boundaries">
                              {(
                                ["north", "south", "east", "west"] as const
                              ).map((d) => (
                                <span key={d}>
                                  <b>{d[0].toUpperCase()}</b>
                                  {p[d]}
                                </span>
                              ))}
                            </div>
                            {p.notes && (
                              <small className="note">{p.notes}</small>
                            )}
                          </td>
                          <td>
                            <strong>{money(Number(p.price))}</strong>
                            <small>Total plot price</small>
                          </td>
                          <td>
                            <span
                              className={`badge ${p.archived ? "blocked" : p.status.toLowerCase()}`}
                            >
                              {p.archived ? "archived" : p.status.toLowerCase()}
                            </span>
                          </td>
                          <td>
                            <div className="row-actions">
                              <Link href={`/plots/archive/${p.id}`} aria-label={`${p.archived ? "Restore" : "Archive"} plot ${p.number}`} title={p.archived ? "View or restore" : "Archive"}><Archive size={15} aria-hidden="true" /></Link>
                              {!p.archived && <Link href={`/plots/edit/${p.id}`} aria-label={`Edit plot ${p.number}`} title="Edit"><Pencil size={15} aria-hidden="true" /></Link>}
                              {!p.archived && !p.hasBookingHistory && <button
                                className="danger"
                                disabled={pending}
                                aria-label={`Delete plot ${p.number}`}
                                title="Delete"
                                onClick={() => remove("plot", p.id)}
                              >
                                <Trash2 size={15} aria-hidden="true" />
                              </button>}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!plots.length && (
                    <Empty
                      title="A little space for something great"
                      text={
                        allPlots.length
                          ? "No plots match these filters."
                          : plotsOnly
                            ? "Create a project under Master Data → Projects, then add its first plot."
                            : "Create a venture, then add its first plot to get started."
                      }
                    />
                  )}
                </div>
              ) : (
                <div className="venture-grid">
                  {ventures
                    .filter((v) =>
                      `${v.name} ${v.code} ${v.location}`
                        .toLowerCase()
                        .includes(query.toLowerCase()),
                    )
                    .map((v) => (
                      <article className="venture-card" key={v.id}>
                        <span className="venture-code">{v.code}</span>
                        <h2>{v.name}</h2>
                        <p>{v.location}</p>
                        <p>
                          {v.description || "Build your next chapter here."}
                        </p>
                        <strong>
                          {v.plots.length} plots{" "}
                          <span className="muted">
                            ·{" "}
                            {
                              v.plots.filter((p) => p.status === "AVAILABLE")
                                .length
                            }{" "}
                            available ·{" "}
                            {
                              v.plots.filter((p) => p.status === "BOOKED")
                                .length
                            }{" "}
                            booked ·{" "}
                            {
                              v.plots.filter((p) => p.status === "BLOCKED")
                                .length
                            }{" "}
                            blocked ·{" "}
                            {
                              v.plots.filter((p) => p.status === "SOLD")
                                .length
                            }{" "}
                            sold
                          </span>
                        </strong>
                        <div className="row-actions">
                          <button
                            onClick={() => {
                              select(v.id);
                              setTab("plots");
                              search("");
                              filter("ALL");
                            }}
                          >
                            View plots →
                          </button>
                          <button
                            onClick={() =>
                              edit({ kind: "venture", record: v })
                            }
                          >
                            Edit
                          </button>
                          <button
                            disabled={pending}
                            className="danger"
                            onClick={() => remove("venture", v.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </article>
                    ))}
                  {!ventures.length && (
                    <Empty
                      title="Your portfolio starts here"
                      text="Create your first venture using New venture above."
                    />
                  )}
                </div>
              )}
              <footer>
                Dimensions in feet · Calculated area in square yards · Prices
                in Indian rupees
              </footer>
            </>
          )}
        </section>
      {editing && (
        <Editor
          branches={branches}
          kind={editing.kind}
          record={editing.record}
          ventures={ventures}
          selected={selected}
          close={() => edit(null)}
          saved={() => {
            edit(null);
            setNotice("Changes saved successfully.");
          }}
        />
      )}
    </>
  );
}
function Stat({
  label,
  value,
  foot,
}: {
  label: string;
  value: string | number;
  foot: string;
}) {
  return (
    <article className="stat">
      <span>{label}</span>
      <h2>{value}</h2>
      <small>{foot}</small>
    </article>
  );
}
function Empty({ title, text }: { title: string; text: string }) {
  return (
    <div className="empty">
      <span>▧</span>
      <h2>{title}</h2>
      <p>{text}</p>
    </div>
  );
}
function Editor({
  kind,
  record,
  ventures,
  branches,
  selected,
  close,
  saved,
}: {
  kind: "plot" | "venture" | "branch";
  record?: Plot | Venture | Branch;
  ventures: Venture[];
  branches: Branch[];
  selected: string;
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
  const b = record as Branch | undefined;
  const p = record as Plot | undefined;
  const v = record as Venture | undefined;
  return (
    <dialog
      ref={dialog}
      onCancel={(e) => {
        e.preventDefault();
        if (!pending) close();
      }}
    >
      <div className="modal-heading">
        <div>
          <span className="eyebrow">PORTFOLIO MANAGEMENT</span>
          <h2>
            {record ? "Edit" : "New"} {kind}
          </h2>
        </div>
        <button
          className="secondary"
          aria-label="Close dialog"
          disabled={pending}
          onClick={close}
        >
          ×
        </button>
      </div>
      <form action={action}>
        <input type="hidden" name="kind" value={kind} />
        <input type="hidden" name="id" value={record?.id || ""} />
        <fieldset disabled={pending}>
          {kind === "branch" ? (
            <>
              <div className="form-grid">
                <Field
                  label="Branch name"
                  name="name"
                  defaultValue={b?.name}
                  placeholder="e.g. Hyderabad Head Office"
                />
                <Field
                  label="Unique branch code"
                  name="code"
                  defaultValue={b?.code}
                  placeholder="e.g. HYD-01"
                />
              </div>
              <label>
                Street address
                <textarea
                  required
                  name="address"
                  maxLength={1000}
                  defaultValue={b?.address}
                  placeholder="Building, floor, street and area"
                />
              </label>
              <div className="form-grid">
                <Field label="City" name="city" defaultValue={b?.city} />
                <Field
                  label="State / Province"
                  name="state"
                  defaultValue={b?.state}
                />
                <Field
                  label="PIN / Postal code"
                  name="postalCode"
                  defaultValue={b?.postalCode}
                />
                <Field
                  label="Country"
                  name="country"
                  defaultValue={b?.country || "India"}
                />
              </div>
            </>
          ) : kind === "venture" ? (
            <>
              <Field
                label="Venture name"
                name="name"
                defaultValue={v?.name}
                placeholder="e.g. Green Meadows"
              />
              <div className="form-grid">
                <Field
                  label="Unique venture code"
                  name="code"
                  defaultValue={v?.code}
                  placeholder="e.g. GM-01"
                />
                <Field
                  label="Location"
                  name="location"
                  defaultValue={v?.location}
                  placeholder="Area, city"
                />
              </div>
              <label>
                Description
                <textarea
                  name="description"
                  maxLength={1000}
                  defaultValue={v?.description}
                />
              </label>
            </>
          ) : (
            <>
              <div className="form-grid">
                <label>
                  Venture
                  <select
                    name="ventureId"
                    defaultValue={
                      p?.ventureId ||
                      (selected !== "all" ? selected : ventures[0]?.id)
                    }
                    required
                  >
                    {ventures.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name}
                      </option>
                    ))}
                  </select>
                </label>
                <Field
                  label="Plot number"
                  name="number"
                  defaultValue={p?.number}
                  placeholder="e.g. A-101"
                />
              </div>
              <div className="form-grid">
                <Field
                  label="Length (feet)"
                  name="length"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="99999999"
                  defaultValue={p?.length}
                />
                <Field
                  label="Width (feet)"
                  name="width"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="99999999"
                  defaultValue={p?.width}
                />
              </div>
              <h3>What surrounds this plot?</h3>
              <div className="form-grid">
                {(["north", "south", "east", "west"] as const).map((d) => (
                  <Field
                    key={d}
                    label={`${d[0].toUpperCase()}${d.slice(1)} boundary`}
                    name={d}
                    defaultValue={p?.[d]}
                    placeholder="e.g. 40 ft road / Plot A-102"
                  />
                ))}
              </div>
              <div className="form-grid">
                <Field
                  label="Total asking price (₹)"
                  name="price"
                  type="number"
                  step="0.01"
                  min="0.01"
                  max="999999999999"
                  defaultValue={p?.price}
                />
                <label>
                  Status
                  <select name="status" defaultValue={p?.status || "AVAILABLE"}>
                    <option value="AVAILABLE">Available</option>
                    <option value="BOOKED">Booked</option>
                    <option value="BLOCKED">Blocked</option>
                    <option value="SOLD">Sold</option>
                  </select>
                </label>
              </div>
              <label>
                Notes (optional)
                <textarea
                  name="notes"
                  maxLength={1000}
                  defaultValue={p?.notes}
                />
              </label>
            </>
          )}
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
            {pending ? "Saving…" : `Save ${kind}`}
          </button>
        </div>
      </form>
    </dialog>
  );
}
