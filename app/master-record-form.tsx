"use client";

import Link from "next/link";
import { useActionState, useState, useTransition, type ReactNode } from "react";
import { Trash2 } from "lucide-react";
import { deleteMasterRecord, saveMasterRecord, type MasterSection } from "./master-data-actions";

export function DeleteMasterRecord({ section, id, label, disabledReason }: {
  section: MasterSection; id: string; label: string; disabledReason?: string | null;
}) {
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  return (
    <>
      <button type="button" className="danger" disabled={pending || Boolean(disabledReason)} aria-label={`Delete ${label.toLowerCase()}`} title={disabledReason || (pending ? "Deleting…" : "Delete")} onClick={() => {
        if (!window.confirm(`Delete this ${label.toLowerCase()}? This cannot be undone.`)) return;
        start(async () => {
          const result = await deleteMasterRecord(section, id);
          setError(result.error ?? "");
        });
      }}><Trash2 size={15} aria-hidden="true" /></button>
      {disabledReason && <small>{disabledReason}</small>}
      {error && <small role="alert">{error}</small>}
    </>
  );
}

export default function MasterRecordForm({ section, label, className = "op-form", cancelHref, children }: {
  section: MasterSection; label: string; className?: string; cancelHref?: string; children: ReactNode;
}) {
  const [result, action, pending] = useActionState(saveMasterRecord.bind(null, section), {});
  return (
    <form className={className} action={action}>
      <fieldset disabled={pending}>{children}</fieldset>
      {result.error && <p className="error" role="alert">{result.error}</p>}
      <div className="page-form-actions">
        {cancelHref && <Link className="button-link secondary" href={cancelHref}>Cancel</Link>}
        <button disabled={pending}>{pending ? "Saving…" : label}</button>
      </div>
    </form>
  );
}
