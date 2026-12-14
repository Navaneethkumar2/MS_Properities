import { MasterEditor } from "../../../master-records";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <MasterEditor section="offers" id={(await params).id}/>;
}
