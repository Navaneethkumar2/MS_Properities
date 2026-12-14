import { redirect } from "next/navigation";
import Form from "next/form";
import { currentAdmin } from "../../../lib/auth";
import { db } from "../../../lib/db";
import MasterDataLayout from "../../master-data-layout";
import PageBreadcrumb from "../../page-breadcrumb";
import EditAgentForm from "./form";
export const dynamic="force-dynamic";
export default async function EditAgentPage({searchParams}:{searchParams:Promise<{id?:string}>}){
 if(!await currentAdmin())redirect("/"); const code=(await searchParams).id?.trim()||"";
 const [agent,branches,cadres,introducers]=await Promise.all([
  code?db.staff.findFirst({where:{memberCode:{equals:code,mode:"insensitive"},role:"AGENT"},include:{agentProfile:true,agentDocuments:{select:{kind:true}}}}):null,
  db.branch.findMany({where:{active:true},select:{id:true,name:true},orderBy:{name:"asc"}}),db.hierarchyLevel.findMany({where:{active:true},select:{id:true,name:true},orderBy:{position:"asc"}}),
  db.staff.findMany({where:{blocked:false},select:{id:true,name:true,memberCode:true,level:{select:{name:true}}},orderBy:{name:"asc"}})
 ]); const p=agent?.agentProfile;
 return <MasterDataLayout section="agent-edit"><div className="page-title"><div><h1>Update Agent</h1></div><PageBreadcrumb items={[{ label: "Dashboard", href: "/admin" }, { label: "Agents", href: "/agent/view" }, { label: "Update Agent" }]} /></div><Form className="agent-lookup panel op-panel" action="/agent/edit"><label>Agent ID *<input name="id" required defaultValue={code} placeholder="Enter agent code"/></label><button>Submit</button></Form>{code&&!agent&&<p className="error">No agent found with ID {code}.</p>}{agent&&!p&&<p className="error">This legacy team account does not yet have a complete agent profile.</p>}{agent&&p&&<section className="panel op-panel"><EditAgentForm agent={{id:agent.id,memberCode:agent.memberCode,name:agent.name,phone:agent.phone,branchId:agent.branchId||"",levelId:agent.levelId||"",managerId:agent.managerId||"",blocked:agent.blocked,guardianName:p.guardianName,gender:p.gender,dateOfBirth:p.dateOfBirth.toISOString().slice(0,10),joinDate:p.joinDate.toISOString().slice(0,10),address:p.address,city:p.city,instagramId:p.instagramId,panNumber:p.panNumber,accountNumber:p.accountNumber,bankName:p.bankName,ifscCode:p.ifscCode,nomineeName:p.nomineeName,nomineeRelation:p.nomineeRelation,nomineeGender:p.nomineeGender,documents:agent.agentDocuments.map(x=>x.kind)}} branches={branches} cadres={cadres} introducers={introducers.filter(x=>x.id!==agent.id).map(x=>({id:x.id,name:x.name,code:x.memberCode,cadre:x.level?.name||"Agent"}))}/></section>}</MasterDataLayout>;
}
