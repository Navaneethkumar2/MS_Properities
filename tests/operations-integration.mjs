// Run explicitly with TEST_DATABASE_URL pointing to an isolated *_test database.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import ts from 'typescript';
import { PrismaClient } from '../generated/client/index.js';
import assert from 'node:assert/strict';
const url=process.env.TEST_DATABASE_URL;
if(!url || !new URL(url).pathname.endsWith('_test'))throw Error('An isolated *_test database is required.');
mkdirSync('.local/test-modules',{recursive:true});
const source=readFileSync('lib/operations-service.ts','utf8').replace("'./operations-rules'",JSON.stringify(pathToFileURL(resolve('lib/operations-rules.ts')).href));
writeFileSync('.local/test-modules/service.mjs',ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText);
const {blockPlot,reviewPayment,reviewExpense}=await import(pathToFileURL(resolve('.local/test-modules/service.mjs')).href);
const db=new PrismaClient({datasources:{db:{url}}});const prefix='QA-'+Date.now();
try{
 const branch=await db.branch.create({data:{name:prefix,code:prefix,address:'Test',city:'Test',state:'Test',postalCode:'000000',country:'India'}});
 const venture=await db.venture.create({data:{name:prefix,code:prefix,location:'Test'}});
 const admin={key:'admin:qa',id:'qa',name:'QA Admin',role:'Super Admin',admin:true,branchId:null,manager:false};
 const agent={...admin,key:'staff:qa-agent',id:'qa-agent',name:'QA Agent',role:'Agent',admin:false,branchId:branch.id};
 const manager={...agent,key:'staff:qa-manager',id:'qa-manager',name:'QA Manager',role:'Branch Manager',manager:true};
 const plot=await db.plot.create({data:{ventureId:venture.id,number:'1',length:30,width:40,price:10000,north:'Road',south:'Plot',east:'Plot',west:'Plot'}});
 async function block(who=agent){return db.$transaction(async tx=>{const proof=await tx.proof.create({data:{name:'test.pdf',mime:'application/pdf',data:Buffer.from('%PDF-test'),uploadedBy:who.key}});return blockPlot(tx,who,{plotId:plot.id,branchId:branch.id,name:prefix,phone:'9876543210',discount:'500',amount:'1000',method:'UPI',date:new Date('2026-11-13'),reference:prefix+Math.random(),proofId:proof.id});});}
 const results=await Promise.allSettled([block(),block({...agent,id:'other',key:'staff:other'})]);
 if(results.every(r=>r.status==='rejected')) console.error(results.map(r=>r.reason));
 assert.equal(results.filter(r=>r.status==='fulfilled').length,1,'concurrent plot blocks: one winner');
 const booking=results.find(r=>r.status==='fulfilled').value;const initial=await db.payment.findFirstOrThrow({where:{bookingId:booking.id}});
 const owner={...agent,id:booking.agentId,key:`staff:${booking.agentId}`};
 await assert.rejects(db.$transaction(tx=>reviewPayment(tx,owner,initial.id,'APPROVED','')));
 await assert.rejects(db.$transaction(tx=>reviewPayment(tx,{...manager,branchId:'wrong'},initial.id,'APPROVED','')));
 await db.$transaction(tx=>reviewPayment(tx,manager,initial.id,'REJECTED','Unreadable proof'));
 assert.equal((await db.plot.findUniqueOrThrow({where:{id:plot.id}})).status,'AVAILABLE');
 assert.equal((await db.booking.findUniqueOrThrow({where:{id:booking.id}})).activePlotId,null);
 const second=await block(); assert.notEqual(second.id,booking.id);
 assert.equal(second.customerId,booking.customerId,'same mobile reuses customer');
 const p2=await db.payment.findFirstOrThrow({where:{bookingId:second.id}});
 const decisions=await Promise.allSettled([db.$transaction(tx=>reviewPayment(tx,admin,p2.id,'APPROVED','ok')),db.$transaction(tx=>reviewPayment(tx,manager,p2.id,'REJECTED','late'))]);
 assert.equal(decisions.filter(r=>r.status==='fulfilled').length,1,'only one reviewer may decide');
 // Continue with an approved initial payment regardless of which concurrent decision won.
 let active=second;let approved=await db.payment.findUniqueOrThrow({where:{id:p2.id}});
 if(approved.approval==='REJECTED'){active=await block();approved=await db.payment.findFirstOrThrow({where:{bookingId:active.id}});await db.$transaction(tx=>reviewPayment(tx,admin,approved.id,'APPROVED','ok'));}
 const later=await db.payment.create({data:{bookingId:active.id,branchId:branch.id,submittedBy:agent.key,amount:100,date:new Date(),method:'CASH',reference:prefix,approval:'PENDING'}});
 await db.$transaction(tx=>reviewPayment(tx,manager,later.id,'REJECTED','bad proof'));
 assert.equal((await db.plot.findUniqueOrThrow({where:{id:plot.id}})).status,'BLOCKED');
 const tooMuch=await db.payment.create({data:{bookingId:active.id,branchId:branch.id,submittedBy:agent.key,amount:9000,date:new Date(),method:'CASH',reference:prefix+'over',approval:'PENDING'}});
 await assert.rejects(db.$transaction(tx=>reviewPayment(tx,manager,tooMuch.id,'APPROVED','')));
 const expense=await db.expense.create({data:{branchId:branch.id,title:'Test',category:'TRAVEL',amount:100,date:new Date(),payee:'Test',status:'PAID',paymentMethod:'CASH',submittedBy:agent.key,approval:'PENDING'}});
 await assert.rejects(db.$transaction(tx=>reviewExpense(tx,agent,expense.id,'APPROVED','')));
 await db.$transaction(tx=>reviewExpense(tx,manager,expense.id,'APPROVED','Receipt checked'));
 assert.ok(await db.auditEvent.count({where:{action:'EXPENSE_APPROVED',targetId:expense.id}}));
 assert.ok(await db.notification.count({where:{recipientKey:agent.key}}));
 console.log('PASS: concurrent blocking, customer identity, reviewer scope, one-time decisions, initial release, fresh reblock, later rejection, overpayment prevention, expense approval, audit and notifications.');
}finally{await db.$disconnect();}
