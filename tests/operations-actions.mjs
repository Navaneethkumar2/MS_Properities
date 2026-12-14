import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';import {resolve} from 'node:path';import {pathToFileURL} from 'node:url';import ts from 'typescript';import assert from 'node:assert/strict';
const url=process.env.TEST_DATABASE_URL;if(!url||!new URL(url).pathname.endsWith('_test'))throw Error('An isolated test database is required.');
const dir=resolve('.local/test-modules');mkdirSync(dir,{recursive:true});
const uri=p=>pathToFileURL(resolve(p)).href;
writeFileSync(`${dir}/action-boundaries.mjs`,`import {PrismaClient} from ${JSON.stringify(uri('generated/client/index.js'))};import {randomBytes,scryptSync,createHash,timingSafeEqual} from 'node:crypto';export const db=new PrismaClient({datasources:{db:{url:process.env.TEST_DATABASE_URL}}});let actor;export const setActor=a=>actor=a;export const requireActor=async()=>actor;export const teamCookie='test';export const revalidatePath=()=>{};export const cookies=async()=>({get:()=>null,delete:()=>{}});export const redirect=()=>{};export const digest=t=>createHash('sha256').update(t).digest('hex');export const hashCustomerPassword=async p=>{const s=randomBytes(16).toString('hex');return s+':'+scryptSync(p,s,64).toString('hex')};export const verify=(p,h)=>{const [s,k]=h.split(':');return timingSafeEqual(scryptSync(p,s,64),Buffer.from(k,'hex'))};`);
let source=readFileSync('app/operations/actions.ts','utf8');
for(const path of ['../../lib/db','../../lib/team-auth','../../lib/customer-auth','next/cache','next/headers','../../lib/auth','next/navigation'])source=source.replaceAll(`'${path}'`,JSON.stringify(uri(`${dir}/action-boundaries.mjs`)));
for(const name of ['operations-rules','proof','validation','customer-rules'])source=source.replaceAll(`'../../lib/${name}'`,JSON.stringify(uri(`lib/${name}.ts`)));
let service=readFileSync('lib/operations-service.ts','utf8').replace("'./operations-rules'",JSON.stringify(uri('lib/operations-rules.ts')));
writeFileSync(`${dir}/service.mjs`,ts.transpileModule(service,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText);
source=source.replace("'../../lib/operations-service'",JSON.stringify(uri(`${dir}/service.mjs`)));
writeFileSync(`${dir}/actions.mjs`,ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText);
const {operation}=await import(uri(`${dir}/actions.mjs`));const {db,setActor}=await import(uri(`${dir}/action-boundaries.mjs`));
function form(kind,values,proof=false){const f=new FormData();f.set('kind',kind);for(const [k,v]of Object.entries(values))f.set(k,String(v));if(proof)f.set('proof',new File([readFileSync('.local/qa-proof.png')],'proof.png',{type:'image/png'}));return f;}
async function call(actor,kind,values,proof=false){setActor(actor);return operation({},form(kind,values,proof));}
const mustOk=r=>assert.equal(r.ok,true,r.error);
try{
const s=await db.staff.findUniqueOrThrow({where:{email:'agent@example.test'}});const m=await db.staff.findUniqueOrThrow({where:{email:'manager@example.test'}});const ad=await db.admin.findUniqueOrThrow({where:{email:'qa-admin'}});
const a={id:s.id,key:`staff:${s.id}`,name:s.name,role:'Agent',admin:false,manager:false,branchId:s.branchId};const manager={...a,id:m.id,key:`staff:${m.id}`,name:m.name,role:'Branch Manager',manager:true};const admin={...a,id:ad.id,key:`admin:${ad.id}`,name:'QA Admin',role:'Super Admin',admin:true,manager:false,branchId:null};
const tag=Date.now();const date='2026-11-13';const v=await db.venture.findUniqueOrThrow({where:{code:'DEMO-GREEN'}});const plot=await db.plot.create({data:{ventureId:v.id,number:`Action-${tag}`,length:30,width:40,north:'N',south:'S',east:'E',west:'W',price:10000}});
mustOk(await call(a,'block',{plotId:plot.id,name:'Action QA Customer',phone:'9777766655',discount:1000,amount:1000,date,reference:`I-${tag}`,method:'UPI'},true));
let b=await db.booking.findFirstOrThrow({where:{plotId:plot.id},include:{payments:true}});
assert.ok((await call(a,'reviewPayment',{id:b.payments[0].id,decision:'APPROVED'})).error);
mustOk(await call(manager,'reviewPayment',{id:b.payments[0].id,decision:'APPROVED'}));
mustOk(await call(a,'customer',{id:b.customerId,name:'Action QA Customer',email:`customer-${tag}@example.test`,password:'TestingPasswordOnly123!'}));
assert.ok((await db.customer.findUniqueOrThrow({where:{id:b.customerId}})).passwordHash);
assert.ok((await call(a,'customer',{id:b.customerId,name:'Action QA Customer',email:`takeover-${tag}@example.test`,password:'TestingPasswordOnly123!'})).error,'agent cannot overwrite active login');
assert.ok((await call(a,'payment',{bookingId:b.id,amount:8001,date,reference:`OVER-${tag}`,method:'CASH'},true)).error);
mustOk(await call(a,'payment',{bookingId:b.id,amount:8000,date,reference:`BAL-${tag}`,method:'CASH'},true));
assert.ok((await call(admin,'sold',{id:b.id})).error,'pending payment must prevent sale');
const later=await db.payment.findFirstOrThrow({where:{bookingId:b.id,initial:false}});mustOk(await call(manager,'reviewPayment',{id:later.id,decision:'APPROVED'}));
assert.ok((await call(manager,'sold',{id:b.id})).error,'only super admin confirms sale');mustOk(await call(admin,'sold',{id:b.id}));
assert.equal((await db.plot.findUniqueOrThrow({where:{id:plot.id}})).status,'SOLD');
const e={branchId:s.branchId,title:`Expense-${tag}`,category:'TRAVEL',amount:150,date,payee:'QA',status:'PAID',paymentMethod:'CASH'};
assert.ok((await call(a,'expense',e)).error,'proof required');mustOk(await call(a,'expense',e,true));const pending=await db.expense.findFirstOrThrow({where:{title:e.title}});assert.equal(pending.approval,'PENDING');mustOk(await call(manager,'reviewExpense',{id:pending.id,decision:'APPROVED'}));
mustOk(await call(manager,'expense',{...e,title:`Manager-${tag}`},true));assert.equal((await db.expense.findFirstOrThrow({where:{title:`Manager-${tag}`}})).approval,'APPROVED');
mustOk(await call(admin,'staff',{name:'Account QA',email:`member-${tag}@example.test`,phone:'9666655544',branchId:s.branchId,levelId:'level-agent',managerId:m.id,password:'TestingPasswordOnly123!'}));
const member=await db.staff.findUniqueOrThrow({where:{email:`member-${tag}@example.test`}});assert.ok(member.passwordHash);mustOk(await call(admin,'blockStaff',{id:member.id,blocked:true}));assert.equal((await db.staff.findUniqueOrThrow({where:{id:member.id}})).blocked,true);
mustOk(await call(admin,'level',{name:`Custom-${tag}`,position:60}));assert.ok((await call(a,'level',{name:'Forbidden',position:70})).error);
console.log('PASS: real action handlers for block, review, customer activation, takeover denial, subsequent payment, sale confirmation, expense proof/approval, staff accounts, user blocking and hierarchy.');
}finally{await db.$disconnect();}
