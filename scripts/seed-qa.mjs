import {PrismaClient} from '../generated/client/index.js';
import {randomBytes,scryptSync} from 'node:crypto';import {writeFileSync} from 'node:fs';
if(!new URL(process.env.DATABASE_URL).pathname.endsWith('_test'))throw Error('QA seed requires an isolated test database.');
const db=new PrismaClient();const password=randomBytes(15).toString('base64url');const salt=randomBytes(16).toString('hex');const hash=`${salt}:${scryptSync(password,salt,64).toString('hex')}`;
try{
const branch=await db.branch.upsert({where:{code:'DEMO-HYD'},update:{},create:{code:'DEMO-HYD',name:'Hyderabad Demo',address:'Demo office',city:'Hyderabad',state:'Telangana',postalCode:'500001',country:'India'}});
await db.admin.upsert({where:{email:'qa-admin'},update:{passwordHash:hash},create:{email:'qa-admin',passwordHash:hash}});
const manager=await db.staff.upsert({where:{email:'manager@example.test'},update:{passwordHash:hash},create:{name:'Demo Branch Manager',email:'manager@example.test',phone:'919999999901',role:'BRANCH_MANAGER',branchId:branch.id,levelId:'level-manager',passwordHash:hash}});
const agent=await db.staff.upsert({where:{email:'agent@example.test'},update:{passwordHash:hash},create:{name:'Demo Agent',email:'agent@example.test',phone:'919999999902',role:'AGENT',branchId:branch.id,levelId:'level-agent',managerId:manager.id,passwordHash:hash}});
const venture=await db.venture.upsert({where:{code:'DEMO-GREEN'},update:{},create:{name:'Green Meadows Demo',code:'DEMO-GREEN',location:'Hyderabad'}});
for(let i=1;i<=3;i++)await db.plot.upsert({where:{ventureId_number:{ventureId:venture.id,number:`D-${i}`}},update:{},create:{ventureId:venture.id,number:`D-${i}`,length:60,width:30,price:100000,north:'40 ft road',south:'Garden',east:'Plot',west:'Park'}});
writeFileSync('.local/qa-credentials.json',JSON.stringify({admin:'qa-admin',manager:'manager@example.test',agent:'agent@example.test',password,branchId:branch.id,agentId:agent.id,managerId:manager.id}),{mode:0o600});
writeFileSync('.local/qa-proof.png',Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=','base64'));
console.log('Seeded isolated QA accounts and plots.');
}finally{await db.$disconnect();}
