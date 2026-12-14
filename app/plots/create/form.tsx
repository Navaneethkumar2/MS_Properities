"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { saveRecord } from "../../actions";

type VentureOption = { id: string; name: string; pricePerSqYard: string };
type PlotValues = { id: string; ventureId: string; number: string; length: string; width: string; sizeSqYards: string; pricePerSqYard: string; price: string; north: string; south: string; east: string; west: string; status: string; notes: string };

export default function CreatePlotForm({ ventures, selectedVenture, plot }: { ventures: VentureOption[]; selectedVenture?: string; plot?: PlotValues }) {
  const [state, action, pending] = useActionState(saveRecord, {});
  const router = useRouter();
  const initialVenture = plot?.ventureId || selectedVenture || ventures[0]?.id || "";
  const [ventureId, setVentureId] = useState(initialVenture);
  const [size, setSize] = useState(plot?.sizeSqYards || "");
  const [rate, setRate] = useState(plot?.pricePerSqYard || ventures.find(venture => venture.id === initialVenture)?.pricePerSqYard || "");
  const cost = size && rate ? (Number(size) * Number(rate)).toFixed(2) : "";
  useEffect(() => { if (state.ok) router.push("/plots"); }, [state.ok, router]);
  return <form className="op-form plot-page-form" action={action}>
    <input type="hidden" name="kind" value="plot" />
    <input type="hidden" name="id" value={plot?.id || ""} />
    <fieldset disabled={pending}>
      <div className="form-grid">
        <label>Project *<select name="ventureId" required value={ventureId} onChange={event => { const id = event.target.value; setVentureId(id); setRate(ventures.find(venture => venture.id === id)?.pricePerSqYard || ""); }}>{ventures.map(venture => <option key={venture.id} value={venture.id}>{venture.name}</option>)}</select></label>
        <label>Plot Number *<input name="number" required maxLength={1000} placeholder="e.g. A-101" defaultValue={plot?.number} /></label>
        <label>Plot Size (Sq. Yards) *<input name="sizeSqYards" type="number" required step="0.01" min="0.01" max="99999999" value={size} onChange={event => setSize(event.target.value)} /></label>
        <label>Price / Sq. Yard *<input name="pricePerSqYard" type="number" required step="0.01" min="0.01" max="999999999999" value={rate} onChange={event => setRate(event.target.value)} /></label>
        <label>Plot Cost<input value={cost} readOnly aria-readonly="true" /></label>
        <label>Status *<select name="status" defaultValue={plot?.status || "AVAILABLE"}><option value="AVAILABLE">Available</option><option value="BOOKED">Booked</option><option value="BLOCKED">Blocked</option><option value="SOLD">Sold</option></select></label>
      </div>
      <h2>Plot Boundaries</h2>
      <div className="form-grid plot-boundaries-grid">
        {(["north", "south", "east", "west"] as const).map(direction => <label key={direction}>{direction[0].toUpperCase() + direction.slice(1)} Boundary *<input name={direction} required maxLength={1000} placeholder="e.g. 40 ft road / Plot A-102" defaultValue={plot?.[direction]} /></label>)}
      </div>
      <input type="hidden" name="notes" value={plot?.notes || ""} />
    </fieldset>
    {state.error && <p className="error" role="alert">{state.error}</p>}
    <div className="page-form-actions"><Link className="button-link secondary" href="/plots">Cancel</Link><button disabled={pending}>{pending ? "Saving…" : plot ? "Update Plot" : "Create Plot"}</button></div>
  </form>;
}
