import { redirect } from "next/navigation";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";
import AgentCreateForm from "./form";
import { nextAgentCode } from "../../../lib/agent-code";
export const dynamic = "force-dynamic";
export default async function CreateAgentPage() {
  if (!await currentAdmin()) redirect("/");
  const [branches, cadres, introducers, existingCodes] = await Promise.all([
    db.branch.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { name: "asc" } }),
    db.hierarchyLevel.findMany({ where: { active: true }, select: { id: true, name: true }, orderBy: { position: "asc" } }),
    db.staff.findMany({ where: { blocked: false }, select: { id: true, name: true, memberCode: true, level: { select: { name: true } } }, orderBy: { name: "asc" } }),
    db.staff.findMany({ where: { memberCode: { startsWith: "MSA", mode: "insensitive" } }, select: { memberCode: true } }),
  ]);
  return <MasterDataLayout section="agent-add"><div className="page-title"><div><h1>Create Agent</h1></div><PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Agents", href: "/agent/view" }, { label: "Create Agent" }]} /></div><section className="panel op-panel"><AgentCreateForm nextCode={nextAgentCode(existingCodes.map(item => item.memberCode))} branches={branches} cadres={cadres} introducers={introducers.map(x => ({ id: x.id, name: x.name, code: x.memberCode, cadre: x.level?.name || "Agent" }))} /></section></MasterDataLayout>;
}
