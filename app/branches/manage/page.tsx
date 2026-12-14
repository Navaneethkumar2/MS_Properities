import { MasterList } from "../../master-records";

export default function Page({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  return <MasterList section="branches" searchParams={searchParams}/>;
}
