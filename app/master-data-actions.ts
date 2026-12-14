"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "../lib/auth";
import { db } from "../lib/db";
import { text } from "../lib/validation";
import { paymentDate } from "../lib/customer-rules";
import { branchDeletionReason } from "../lib/branch-deletion";

export type MasterSection = "branches" | "states" | "offers";

export async function deleteMasterRecord(section: MasterSection, id: string) {
  try {
    await requireAdmin();
    if (section === "branches") {
      const reason = await branchDeletionReason(id);
      if (reason) return { error: reason };
      await db.branch.delete({ where: { id } });
    }
    else if (section === "states") await db.masterState.delete({ where: { id } });
    else if (section === "offers") await db.agentOffer.delete({ where: { id } });
    else return { error: "Unknown Master Data section." };
  } catch (error) {
    if ((error as { code?: string }).code === "P2003") {
      return { error: "This branch is linked to other records and cannot be deleted." };
    }
    return { error: "Could not delete the record. Refresh and try again." };
  }
  revalidatePath("/");
  revalidatePath("/operations");
  revalidatePath(section === "offers" ? "/agentOffer" : `/${section}/manage`);
  return {};
}

export async function saveMasterRecord(section: MasterSection, _: { error?: string }, form: FormData): Promise<{ error?: string }> {
  try {
    await requireAdmin();
    const id = text(form, "id", true);
    const status = text(form, "status");
    if (status !== "active" && status !== "inactive") throw new Error("Choose a valid status.");
    const active = status === "active";

    if (section === "branches") {
      const data = { name: text(form, "name"), address: text(form, "address"), active };
      if (id) await db.branch.update({ where: { id }, data });
      else await db.branch.create({ data: {
        ...data, code: `BR-${randomUUID().slice(0, 12).toUpperCase()}`,
        city: "", state: "", postalCode: "",
      } });
    } else if (section === "states") {
      const data = { name: text(form, "name"), active };
      const duplicate = await db.masterState.findFirst({
        where: { name: { equals: data.name, mode: "insensitive" }, NOT: { id } },
      });
      if (duplicate) throw new Error("A state with this name already exists.");
      if (id) await db.masterState.update({ where: { id }, data });
      else await db.masterState.create({ data });
    } else if (section === "offers") {
      const agentId = text(form, "agentId");
      const agent = await db.staff.findFirst({ where: { id: agentId, role: "AGENT" } });
      if (!agent) throw new Error("Select an agent.");
      const worth = text(form, "worth");
      if (!/^\d{1,12}(\.\d{1,2})?$/.test(worth) || Number(worth) <= 0) {
        throw new Error("Enter a positive worth with up to two decimal places.");
      }
      const rawDate = text(form, "givenDate");
      const givenDate = paymentDate(rawDate);
      const file = form.get("image");
      let media: { image?: Uint8Array<ArrayBuffer>; imageMime?: string } = {};
      if (file instanceof File && file.size) {
        if (file.size > 5 * 1024 * 1024) throw new Error("Image must be 5 MB or smaller.");
        const image = new Uint8Array(await file.arrayBuffer());
        const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => image[index] === byte);
        const jpeg = [255, 216, 255].every((byte, index) => image[index] === byte);
        if (!png && !jpeg) throw new Error("Upload a JPEG or PNG image.");
        media = { image, imageMime: png ? "image/png" : "image/jpeg" };
      }
      const data = { agentId, worth, givenDate, active, ...media };
      if (id) await db.agentOffer.update({ where: { id }, data });
      else await db.agentOffer.create({ data });
    } else {
      throw new Error("Unknown Master Data section.");
    }
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return { error: "This record already exists." };
    if ((error as { code?: string }).code === "P2025") return { error: "This record no longer exists." };
    return { error: error instanceof Error && !("code" in error) ? error.message : "Could not save the record." };
  }
  revalidatePath("/");
  revalidatePath("/operations");
  const destination = section === "offers" ? "/agentOffer" : `/${section}/manage`;
  revalidatePath(destination);
  redirect(destination);
}
