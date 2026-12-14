import AgentReport from "../agent-report";
import type { AgentFilters } from "../report-data";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<AgentFilters> }) { return <AgentReport blocked={false} filters={await searchParams} />; }
