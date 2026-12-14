import { notFound, redirect } from "next/navigation";
import { currentAdmin } from "../../../../lib/auth";
import { db } from "../../../../lib/db";
import CadreEditor from "../../editor";

export default async function EditCadrePage({ params }: { params: Promise<{ id: string }> }) {
  if (!await currentAdmin()) redirect("/");
  const { id } = await params;
  const cadre = await db.hierarchyLevel.findUnique({ where: { id } });
  if (!cadre) notFound();
  return <CadreEditor cadre={{
    id: cadre.id,
    name: cadre.name,
    percentage: cadre.percentage?.toString() ?? "",
    gap: cadre.gap?.toString() ?? "",
    active: cadre.active,
  }} />;
}
