import Link from "next/link";
import { redirect } from "next/navigation";
import { currentAdmin } from "../../lib/auth";
import { db } from "../../lib/db";
import MasterDataLayout from "../master-data-layout";
import { Login } from "../workspace";

export const dynamic = "force-dynamic";

function indiaDay() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const value = (part: string) => Number(parts.find(item => item.type === part)?.value);
  const start = new Date(Date.UTC(value("year"), value("month") - 1, value("day")) - 330 * 60_000);
  return { start, end: new Date(start.getTime() + 86_400_000) };
}

function Icon({ kind }: { kind: "projects" | "agents" }) {
  return kind === "projects" ? <svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor"><path d="M9 3h30a4 4 0 0 1 4 4v38H29V34H19v11H5V7a4 4 0 0 1 4-4Zm3 9v6h6v-6h-6Zm11 0v6h6v-6h-6Zm11 0v6h6v-6h-6ZM12 24v6h6v-6h-6Zm11 0v6h6v-6h-6Zm11 0v6h6v-6h-6Z" /></svg> : <svg aria-hidden="true" viewBox="0 0 48 48" fill="currentColor"><circle cx="24" cy="13" r="7"/><path d="M12 40v-5c0-7 5-12 12-12s12 5 12 12v5H12Z"/><circle cx="7" cy="18" r="5"/><path d="M1 36v-3c0-5 3-9 8-10 2 0 4 1 5 2-3 3-5 7-5 12H1Z"/><circle cx="41" cy="18" r="5"/><path d="M47 36v-3c0-5-3-9-8-10-2 0-4 1-5 2 3 3 5 7 5 12h8Z"/></svg>;
}

function Card({ title, value, href, badge, kind }: { title: string; value: number; href: string; badge: string; kind: "projects" | "agents" | "sales" }) {
  return <article className={`dashboard-card dashboard-card-${kind}`}>
    <div className="dashboard-card-heading"><span>{title}</span>{kind !== "sales" && <Icon kind={kind} />}</div>
    <strong>{value.toLocaleString("en-IN")}</strong>
    <Link href={href}>{badge}</Link>
  </article>;
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const params = await searchParams;
  if (params.view === "branches") redirect("/branches/manage");
  if (params.venture) redirect(`/plots?venture=${encodeURIComponent(params.venture)}`);
  const admin = await currentAdmin();
  if (!admin) return <Login />;
  const { start, end } = indiaDay();
  const [projects, agents, todaySales, totalSales] = await Promise.all([
    db.venture.count(),
    db.staff.count({ where: { role: "AGENT" } }),
    db.booking.count({ where: { rejected: false, soldAt: { gte: start, lt: end } } }),
    db.booking.count({ where: { rejected: false, soldAt: { not: null } } }),
  ]);
  return <MasterDataLayout section="dashboard">
    <div className="dashboard-summary">
      <h1>Dashboard</h1>
      <div className="dashboard-card-grid">
        <Card title="Projects" value={projects} href="/projects" badge="Projects" kind="projects" />
        <Card title="Agents" value={agents} href="/agent/view" badge="Agents" kind="agents" />
        <Card title="Today’s Sales" value={todaySales} href="/operations?view=sales" badge="Today’s Sales" kind="sales" />
        <Card title="Total Sales" value={totalSales} href="/operations?view=sales" badge="Sales" kind="sales" />
      </div>
    </div>
  </MasterDataLayout>;
}
