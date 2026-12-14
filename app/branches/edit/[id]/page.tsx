import { MasterEditor } from "../../../master-records";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <MasterEditor section="branches" id={(await params).id}/>;
}
