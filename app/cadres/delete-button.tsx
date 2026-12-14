"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteCadre } from "./actions";

export default function DeleteCadreButton({ id, name, returnToList = false }: { id: string; name: string; returnToList?: boolean }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  const router = useRouter();

  return (
    <span>
      <button type="button" className="danger" disabled={pending} aria-label={`Delete ${name}`} title={pending ? "Deleting…" : "Delete"} onClick={() => {
        if (!window.confirm(`Delete cadre “${name}”? This cannot be undone.`)) return;
        setError("");
        startTransition(async () => {
          const result = await deleteCadre(id);
          setError(result.error || "");
          if (result.ok && returnToList) router.push("/cadres/manage");
        });
      }}><Trash2 size={15} aria-hidden="true" />{returnToList ? (pending ? "Deleting…" : "Delete") : null}</button>
      {error && <small className="error" role="alert">{error}</small>}
    </span>
  );
}
