"use client";

import { useMemo, useState } from "react";

type Agent = { id: string; name: string; code: string };
type Plot = { id: string; number: string; length: string; width: string; price: string; status: string };
type Project = { id: string; name: string; pricePerSqYard: string; plots: Plot[] };

export default function CustomerPropertyFields({ agents, projects }: { agents: Agent[]; projects: Project[] }) {
  const [projectId, setProjectId] = useState("");
  const [plotId, setPlotId] = useState("");
  const [rate, setRate] = useState("");
  const project = projects.find(item => item.id === projectId);
  const plots = project?.plots.filter(plot => plot.status === "AVAILABLE") || [];
  const plot = useMemo(() => plots.find(item => item.id === plotId), [plots, plotId]);
  const size = plot ? (Number(plot.length) * Number(plot.width) / 9).toFixed(2) : "";
  const cost = size && rate ? (Number(size) * Number(rate)).toFixed(2) : "";

  return <>
    <h3>Property Details</h3>
    <div className="form-grid">
      <label>Agent *<select name="agentId" required defaultValue=""><option value="">Select agent</option>{agents.map(agent => <option key={agent.id} value={agent.id}>{agent.name} ({agent.code})</option>)}</select></label>
      <label>Projects (available) *<select name="projectId" required value={projectId} onChange={event => { const next = event.target.value; setProjectId(next); setPlotId(""); setRate(projects.find(item => item.id === next)?.pricePerSqYard || ""); }}><option value="">Select project</option>{projects.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
      <label>Plot number *<select name="plotId" required value={plotId} onChange={event => setPlotId(event.target.value)} disabled={!projectId}><option value="">Select plot</option>{plots.map(item => <option key={item.id} value={item.id}>{item.number}</option>)}</select></label>
      <label>Plot size (sq. yd.)<input value={size} readOnly /></label>
      <label>Price / sq. yard *<input name="customerPricePerSqYard" type="number" required min="0.01" step="0.01" value={rate} onChange={event => setRate(event.target.value)} /></label>
      <label>Plot cost<input value={cost} readOnly /></label>
      <label>Purchase type *<select name="purchaseType" required defaultValue="SETTLEMENT"><option value="SETTLEMENT">Settlement Plan</option><option value="INSTALLMENT">Installment Plan</option></select></label>
    </div>
  </>;
}
