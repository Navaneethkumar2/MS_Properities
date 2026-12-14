import { MasterEditor } from "../../../master-records";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <MasterEditor section="states" id={(await params).id}/>;
}
