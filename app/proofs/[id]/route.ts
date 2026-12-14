import { db } from '../../../lib/db';
import { currentActor } from '../../../lib/team-auth';
import { currentCustomer } from '../../../lib/customer-auth';
import { canAccess } from '../../../lib/operations-rules';
export const runtime = 'nodejs';
export async function GET(_: Request, { params }: { params: Promise<{id:string}> }) {
 const {id}=await params; const [actor, customer]=await Promise.all([currentActor(),currentCustomer()]);
 if (!actor&&!customer) return new Response('Sign in required',{status:401});
 const meta=await db.proof.findUnique({where:{id},select:{payment:{include:{booking:true}},expense:true}});
 if (!meta) return new Response('Not found',{status:404});
 const permitted=actor && ((meta.payment&&canAccess(actor,meta.payment))||(meta.expense&&canAccess(actor,meta.expense))) || customer&&meta.payment?.booking.customerId===customer.id;
 if (!permitted) return new Response('Not found',{status:404});
 const p=await db.proof.findUniqueOrThrow({where:{id}});
 return new Response(new Uint8Array(p.data),{headers:{'Content-Type':p.mime,'Content-Disposition':`inline; filename="${p.name}"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; sandbox"}});
}
