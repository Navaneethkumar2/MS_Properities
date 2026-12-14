"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "../../../lib/auth";
import { hashCustomerPassword } from "../../../lib/customer-auth";
import { paymentDate } from "../../../lib/customer-rules";
import { db } from "../../../lib/db";
import { mobileKey } from "../../../lib/operations-rules";
import { text } from "../../../lib/validation";
import { AgentDocumentKind, Gender } from "../../../generated/client";
import { nextAgentCode } from "../../../lib/agent-code";

export type AgentCreateResult = { error?: string; field?: string; createdCode?: string };

class AgentFieldError extends Error {
  constructor(readonly field: string, message: string) { super(message); }
}

function validateField<T>(field: string, validation: () => T): T {
  try { return validation(); }
  catch (error) { throw new AgentFieldError(field, error instanceof Error ? error.message : "Invalid value."); }
}

async function validateFieldAsync<T>(field: string, validation: () => Promise<T>): Promise<T> {
  try { return await validation(); }
  catch (error) { throw new AgentFieldError(field, error instanceof Error ? error.message : "Invalid value."); }
}

async function document(file: FormDataEntryValue | null, kind: AgentDocumentKind) {
  if (!(file instanceof File) || !file.size) return null;
  if (file.size > 5 * 1024 * 1024) throw new Error("Each upload must be 5 MB or smaller.");
  const data = Buffer.from(await file.arrayBuffer());
  const jpeg = data.subarray(0, 3).equals(Buffer.from([255, 216, 255]));
  const png = data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const pdf = data.subarray(0, 5).toString() === "%PDF-";
  if (!jpeg && !png && !pdf) throw new Error("Documents must be genuine JPEG, PNG or PDF files.");
  if (kind === AgentDocumentKind.PHOTO && !jpeg && !png) throw new Error("Agent photo must be a JPEG or PNG image.");
  return { kind, name: file.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 150), mime: jpeg ? "image/jpeg" : png ? "image/png" : "application/pdf", data };
}

export async function createAgent(_: AgentCreateResult, form: FormData): Promise<AgentCreateResult> {
  let createdCode: string;
  try {
    await requireAdmin();
    const branchId = text(form, "branchId");
    const levelId = text(form, "levelId");
    const introducedBy = text(form, "introducedBy");
    const managerId = introducedBy === "ADMIN" ? null : introducedBy;
    const gender = text(form, "gender") as Gender;
    const nomineeGender = text(form, "nomineeGender") as Gender;
    if (!Object.values(Gender).includes(gender)) throw new AgentFieldError("gender", "Choose a valid gender.");
    if (!Object.values(Gender).includes(nomineeGender)) throw new AgentFieldError("nomineeGender", "Choose a valid nominee gender.");
    const dateOfBirth = validateField("dateOfBirth", () => paymentDate(text(form, "dateOfBirth")));
    const joinDate = validateField("joinDate", () => paymentDate(text(form, "joinDate")));
    const phone = validateField("phone", () => mobileKey(text(form, "phone")));
    const panNumber = text(form, "panNumber").toUpperCase();
    const ifscCode = text(form, "ifscCode", true).toUpperCase();
    const accountNumber = text(form, "accountNumber", true);
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panNumber)) throw new AgentFieldError("panNumber", "Enter a valid PAN number.");
    if (ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscCode)) throw new AgentFieldError("ifscCode", "Enter a valid IFSC code.");
    if (accountNumber && !/^\d{6,20}$/.test(accountNumber)) throw new AgentFieldError("accountNumber", "Enter a valid bank account number.");
    const password = String(form.get("password") || "");
    if (password && (password.length < 6 || password.length > 128)) throw new AgentFieldError("password", "Password must be 6–128 characters.");
    const passwordHash = password ? await hashCustomerPassword(password) : null;
    const [branch, level, manager, duplicate] = await Promise.all([
      db.branch.findUnique({ where: { id: branchId } }), db.hierarchyLevel.findUnique({ where: { id: levelId } }),
      managerId ? db.staff.findUnique({ where: { id: managerId }, include: { level: true } }) : null,
      db.staff.findFirst({ where: { phone } }),
    ]);
    if (!branch?.active) throw new AgentFieldError("branchId", "Choose an active branch.");
    if (!level?.active) throw new AgentFieldError("levelId", "Choose an active cadre.");
    if (managerId && !manager) throw new AgentFieldError("introducedBy", "Choose a valid introducer.");
    if (manager?.level && manager.level.position >= level.position) throw new AgentFieldError("introducedBy", "Introducer must have a higher cadre than the new agent.");
    if (duplicate) throw new AgentFieldError("phone", "An agent with this mobile number already exists.");
    const inputs = [["photo", AgentDocumentKind.PHOTO], ["application", AgentDocumentKind.APPLICATION], ["aadhaar", AgentDocumentKind.AADHAAR], ["panCopy", AgentDocumentKind.PAN], ["bankPassbook", AgentDocumentKind.BANK_PASSBOOK]] as const;
    const documents = (await Promise.all(inputs.map(([name, kind]) => validateFieldAsync(name, () => document(form.get(name), kind))))).filter(Boolean);
    createdCode = await db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext('ms-properties-agent-code'))::text AS locked`;
      const existingCodes = await tx.staff.findMany({
        where: { memberCode: { startsWith: "MSA", mode: "insensitive" } },
        select: { memberCode: true },
      });
      const memberCode = nextAgentCode(existingCodes.map(item => item.memberCode));
      const staff = await tx.staff.create({ data: { memberCode, name: text(form, "name"), email: `${memberCode.toLowerCase()}@agents.msproperties.local`, phone, passwordHash, role: "AGENT", branchId, levelId, managerId, blocked: text(form, "status") === "inactive" } });
      await tx.agentProfile.create({ data: { staffId: staff.id, guardianName: text(form, "guardianName"), gender, dateOfBirth, joinDate, address: text(form, "address", true), city: text(form, "city", true), instagramId: text(form, "instagramId", true), panNumber, accountNumber, bankName: text(form, "bankName", true), ifscCode, nomineeName: text(form, "nomineeName"), nomineeRelation: text(form, "nomineeRelation"), nomineeGender } });
      if (documents.length) await tx.agentDocument.createMany({ data: documents.map((item) => ({ ...item!, staffId: staff.id })) });
      return memberCode;
    });
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") return { error: "Agent code, mobile number or login already exists.", field: "phone" };
    if (error instanceof AgentFieldError) return { error: error.message, field: error.field };
    if (error instanceof Error) {
      const field = error.message.match(/^(\w+):/)?.[1];
      if (field) return { error: error.message, field };
    }
    return { error: error instanceof Error ? error.message : "Unable to create agent." };
  }
  revalidatePath("/operations");
  revalidatePath("/agent/view");
  return { createdCode: createdCode! };
}
