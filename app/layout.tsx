import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import '@fortawesome/fontawesome-free/css/all.min.css';
import './tailwind.css';
import './globals.css';
import './public-reference.css';
import { currentActor } from '../lib/team-auth';
import { db } from '../lib/db';
import PersistentShell from './persistent-shell';
import Notifications from './notifications';
import NumberInputScrollGuard from './number-input-scroll-guard';
export const metadata: Metadata = { title: 'MS Properties HUB', description: 'Real-estate venture, plot, branch and customer management' };
const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap', variable: '--font-app' });
export default async function Layout({ children }: { children: React.ReactNode }) {
  const actor = await currentActor();
  const [projects, branchCount] = actor ? await Promise.all([
    db.venture.findMany({
      select: { id: true, name: true, _count: { select: { plots: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    db.branch.count(),
  ]) : [[], 0];
  const ventures = projects.map(({ id, name, _count }) => ({ id, name, plotCount: _count.plots }));
  return <html lang="en" className={plusJakartaSans.variable}><head>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
    <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
  </head><body>
    <NumberInputScrollGuard />
    <PersistentShell
      actor={actor && { name: actor.name, role: actor.role, admin: actor.admin }}
      ventures={ventures}
      branchCount={branchCount}
      notifications={actor ? <Notifications /> : null}
    >{children}</PersistentShell>
  </body></html>;
}
