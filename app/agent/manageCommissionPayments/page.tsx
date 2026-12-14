import CommissionReport from "../commission-report";
import type { CommissionFilters } from "../commission-data";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams }: { searchParams: Promise<CommissionFilters> }) { return <CommissionReport kind="SETTLEMENT" filters={await searchParams} />; }
