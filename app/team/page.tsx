import { currentActor } from '../../lib/team-auth';
import { redirect } from 'next/navigation';
import TeamLogin from './login';
export const dynamic = 'force-dynamic';
export default async function Page() { if (await currentActor()) redirect('/operations'); return <TeamLogin/>; }
