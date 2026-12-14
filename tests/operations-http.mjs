import assert from 'node:assert/strict';import {PrismaClient} from '../generated/client/index.js';import {randomBytes,createHash} from 'node:crypto';
const url=process.env.TEST_DATABASE_URL;if(!url||!new URL(url).pathname.endsWith('_test'))throw Error('Test database required');
const db=new PrismaClient({datasources:{db:{url}}});const origin=process.env.TEST_ORIGIN||'http://127.0.0.1:3020';
const hash=t=>createHash('sha256').update(t).digest('hex');
try{
 const agent=await db.staff.findUniqueOrThrow({where:{email:'agent@example.test'}});const manager=await db.staff.findUniqueOrThrow({where:{email:'manager@example.test'}});
 const payment=await db.payment.findFirstOrThrow({where:{submittedBy:`staff:${agent.id}`,proofId:{not:null}},include:{booking:true}});
 async function staffCookie(id){const t=randomBytes(32).toString('hex');await db.staffSession.create({data:{tokenHash:hash(t),staffId:id,expiresAt:new Date(Date.now()+600000)}});return `estate_team_session=${t}`;}
 const agentCookie=await staffCookie(agent.id);const managerCookie=await staffCookie(manager.id);
 assert.equal((await fetch(`${origin}/proofs/${payment.proofId}`)).status,401);
 const proof=await fetch(`${origin}/proofs/${payment.proofId}`,{headers:{cookie:agentCookie}});assert.equal(proof.status,200);assert.equal(proof.headers.get('cache-control'),'private, no-store');
 const foreign=await db.proof.findFirstOrThrow({where:{uploadedBy:'staff:qa-agent'}});
 assert.equal((await fetch(`${origin}/proofs/${foreign.id}`,{headers:{cookie:agentCookie}})).status,404);
 for(const format of ['pdf','xlsx']){const r=await fetch(`${origin}/reports/export?format=${format}`,{headers:{cookie:managerCookie}});assert.equal(r.status,200);assert.ok((await r.arrayBuffer()).byteLength>100);}
 assert.equal((await fetch(`${origin}/reports/export?format=pdf`)).status,401);
 const token=randomBytes(32).toString('hex');await db.customerSession.create({data:{tokenHash:hash(token),customerId:payment.booking.customerId,expiresAt:new Date(Date.now()+600000)}});
 const customerCookie=`estate_customer_session=${token}`;
 assert.equal((await fetch(`${origin}/proofs/${payment.proofId}`,{headers:{cookie:customerCookie}})).status,200);
 assert.equal((await fetch(`${origin}/proofs/${foreign.id}`,{headers:{cookie:customerCookie}})).status,404);
 assert.equal((await fetch(`${origin}/reports/export?format=pdf`,{headers:{cookie:customerCookie}})).status,401);
 await db.staff.update({where:{id:agent.id},data:{blocked:true}});
 assert.equal((await fetch(`${origin}/proofs/${payment.proofId}`,{headers:{cookie:agentCookie}})).status,401);
 await db.staff.update({where:{id:agent.id},data:{blocked:false}});
 console.log('PASS: proof authentication, cross-user isolation, customer ownership, report authorization, PDF/XLSX downloads and immediate blocked-user denial.');
}finally{await db.$disconnect();}
