import AdminWorkspace from "../admin-workspace";

export const dynamic = "force-dynamic";

export default function PlotsPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  return <AdminWorkspace searchParams={searchParams} plotsOnly />;
}
