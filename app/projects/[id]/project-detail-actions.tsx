"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProject } from "../actions";

export default function ProjectDetailDelete({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  return <>
    <button className="danger" disabled={pending} onClick={() => {
      if (!window.confirm(`Delete project “${name}”? This cannot be undone.`)) return;
      start(async () => {
        const result = await deleteProject(id);
        if (result.error) setError(result.error);
        else router.push("/projects");
      });
    }}>{pending ? "Deleting…" : "Delete Project"}</button>
    {error && <p className="error" role="alert">{error}</p>}
  </>;
}
