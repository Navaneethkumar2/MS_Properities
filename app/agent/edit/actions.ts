"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "../../../lib/auth";
import { hashCustomerPassword } from "../../../lib/customer-auth";
import { paymentDate } from "../../../lib/customer-rules";
import { db } from "../../../lib/db";
import { mobileKey } from "../../../lib/operations-rules";
import { text } from "../../../lib/validation";
import { AgentDocumentKind, Gender } from "../../../generated/client";
export type EditAgentResult = { error?: string };
async function readDocument(file: FormDataEntryValue | null, kind: AgentDocumentKind) {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > 5 * 1024 * 1024) throw new Error("Each upload must be 5 MB or smaller.");
  const data = Buffer.from(await file.arrayBuffer());
  const jpeg = data.subarray(0, 3).equals(Buffer.from([255,216,255]));
  const png = data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  const pdf = data.subarray(0, 5).toString() === "%PDF-";
  if (!jpeg && !png && !pdf) throw new Error("Documents must be genuine JPEG, PNG or PDF files.");
  if (kind === "PHOTO" && !jpeg && !png) throw new Error("Agent photo must be a JPEG or PNG image.");
  return { kind, name: file.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0,150), mime: jpeg ? "image/jpeg" : png ? "image/png" : "application/pdf", data };
}
export async function updateAgent(_: EditAgentResult, form: FormData): Promise<EditAgentResult> {
  let code = "";
  try {
    await requireAdmin();
    const id = text(form, "id");
    const existing = await db.staff.findUnique({ where: { id }, include: { agentProfile: true } });
    if (!existing?.agentProfile || existing.role !== "AGENT") throw new Error("Agent profile no longer exists.");
    code = existing.memberCode;
    const branchId = text(form, "branchId"), levelId = text(form, "levelId"), introducedBy = text(form, "introducedBy");
    const managerId = introducedBy === "ADMIN" ? null : introducedBy;
    if (managerId === id) throw new Error("An agent cannot introduce themselves.");
    const gender = text(form, "gender") as Gender, nomineeGender = text(form, "nomineeGender") as Gender;
    if (!Object.values(Gender).includes(gender) || !Object.values(Gender).includes(nomineeGender)) throw new Error("Choose valid gender details.");
    const dateOfBirth = paymentDate(text(form, "dateOfBirth")), joinDate = paymentDate(text(form, "joinDate"));
    const phone = mobileKey(text(form, "phone"));
    const panNumber = text(form, "panNumber").toUpperCase(), ifscCode = text(form, "ifscCode", true).toUpperCase(), accountNumber = text(form, "accountNumber", true);
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) throw new Error("Enter a valid PAN number.");
    if (ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) throw new Error("Enter a valid IFSC code.");
    if (accountNumber && !/^\d{6,20}$/.test(accountNumber)) throw new Error("Enter a valid bank account number.");
    const password = String(form.get("password") || "");
    if (password && (password.length < 6 || password.length > 128)) throw new Error("Password must be 6–128 characters.");
    const [branch, level, manager, duplicate] = await Promise.all([
      db.branch.findUnique({ where: { id: branchId } }), db.hierarchyLevel.findUnique({ where: { id: levelId } }),
      managerId ? db.staff.findUnique({ where: { id: managerId }, include: { level: true } }) : null,
      db.staff.findFirst({ where: { phone, id: { not: id } } }),
    ]);
    if (!branch?.active || !level?.active) throw new Error("Choose an active branch and cadre.");
    if (managerId && !manager) throw new Error("Choose a valid introducer.");
    if (manager?.level && manager.level.position >= level.position) throw new Error("Introducer must have a higher cadre than the agent.");
    if (duplicate) throw new Error("Another agent already uses this mobile number.");
    const inputs = [["photo",AgentDocumentKind.PHOTO],["application",AgentDocumentKind.APPLICATION],["aadhaar",AgentDocumentKind.AADHAAR],["panCopy",AgentDocumentKind.PAN],["bankPassbook",AgentDocumentKind.BANK_PASSBOOK]] as const;
    const documents = (await Promise.all(inputs.map(([name,kind]) => readDocument(form.get(name),kind)))).filter(Boolean);
    await db.$transaction(async tx => {
      await tx.staff.update({ where: { id }, data: { name: text(form,"name"), phone, branchId, levelId, managerId, blocked: text(form,"status") === "inactive", ...(password ? { passwordHash: await hashCustomerPassword(password) } : {}) } });
      await tx.agentProfile.update({ where: { staffId: id }, data: { guardianName: text(form,"guardianName"), gender, dateOfBirth, joinDate, address: text(form,"address",true), city: text(form,"city",true), instagramId: text(form,"instagramId",true), panNumber, accountNumber, bankName: text(form,"bankName",true), ifscCode, nomineeName: text(form,"nomineeName"), nomineeRelation: text(form,"nomineeRelation"), nomineeGender } });
      for (const item of documents) await tx.agentDocument.upsert({ where: { staffId_kind: { staffId: id, kind: item!.kind } }, create: { ...item!, staffId: id }, update: item! });
      if (password) await tx.staffSession.deleteMany({ where: { staffId: id } });
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return { error: "Agent code, mobile number or login already exists." };
    return { error: error instanceof Error ? error.message : "Unable to update agent." };
  }
  revalidatePath("/agent/view"); revalidatePath("/agent/edit"); revalidatePath("/operations");
  redirect(`/agent/view?id=${encodeURIComponent(code)}`);
}
