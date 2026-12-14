"use server";

import { revalidatePath } from "next/cache";
import { db } from "../../lib/db";
import { requireAdmin } from "../../lib/auth";
import { ProjectAssetKind, ProjectStatus } from "../../generated/client";

export type ProjectResult = { ok?: boolean; error?: string };

const clean = (value: FormDataEntryValue | null, required = false) => {
  const result = typeof value === "string" ? value.trim() : "";
  if (required && !result)
    throw new Error("Complete all required project fields.");
  if (result.length > 2000) throw new Error("Project text is too long.");
  return result;
};

const list = (value: FormDataEntryValue | null) =>
  clean(value)
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 100);

async function image(file: FormDataEntryValue | null, required = false) {
  if (!(file instanceof File) || !file.size) {
    if (required) throw new Error("Project image and plan image are required.");
    return null;
  }
  if (file.size > 5 * 1024 * 1024)
    throw new Error("Each image must be 5 MB or smaller.");
  const data = Buffer.from(await file.arrayBuffer());
  const mime = data.subarray(0, 3).equals(Buffer.from([255, 216, 255]))
    ? "image/jpeg"
    : data.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      ? "image/png"
      : "";
  if (!mime)
    throw new Error("Project images must be genuine JPEG or PNG files.");
  return {
    name: file.name.replace(/[^a-zA-Z0-9._ -]/g, "_").slice(0, 150),
    mime,
    data,
  };
}

export async function saveProject(
  _: ProjectResult,
  form: FormData,
): Promise<ProjectResult> {
  try {
    await requireAdmin();
    const id = clean(form.get("id"));
    const name = clean(form.get("name"), true);
    const location = clean(form.get("location"), true);
    const address = clean(form.get("address"));
    const description = clean(form.get("description"));
    const position = Number(clean(form.get("position"), true));
    const pricePerSqYard = clean(form.get("pricePerSqYard"), true);
    const projectStatus = clean(
      form.get("projectStatus"),
      true,
    ) as ProjectStatus;
    if (!Object.values(ProjectStatus).includes(projectStatus))
      throw new Error("Choose a valid project status.");
    if (!Number.isInteger(position) || position < 0 || position > 999999)
      throw new Error("Project position must be a whole number.");
    if (!/^\d+(\.\d{1,2})?$/.test(pricePerSqYard) || Number(pricePerSqYard) < 0)
      throw new Error("Enter a valid price per square yard.");
    const surveyNumbers = list(form.get("surveyNumbers"));
    const videoUrls = list(form.get("videoUrls"));
    if (
      videoUrls.some((url) => {
        try {
          return !["http:", "https:"].includes(new URL(url).protocol);
        } catch {
          return true;
        }
      })
    )
      throw new Error("Each video URL must be a valid HTTP or HTTPS URL.");

    const existing = id ? await db.venture.findUnique({ where: { id } }) : null;
    if (id && !existing) throw new Error("Project no longer exists.");
    const projectImage = await image(form.get("projectImage"), !id);
    const planImage = await image(form.get("planImage"), !id);
    const otherImages = (
      await Promise.all(
        form
          .getAll("otherImages")
          .slice(0, 10)
          .map((file) => image(file)),
      )
    ).filter(Boolean) as NonNullable<Awaited<ReturnType<typeof image>>>[];

    await db.$transaction(async (tx) => {
      const project = id
        ? await tx.venture.update({
            where: { id },
            data: {
              name,
              location,
              address,
              description,
              position,
              pricePerSqYard,
              projectStatus,
              surveyNumbers,
              videoUrls,
            },
          })
        : await tx.venture.create({
            data: {
              name,
              code: `PRJ-${Date.now().toString(36).toUpperCase()}`,
              location,
              address,
              description,
              position,
              pricePerSqYard,
              projectStatus,
              surveyNumbers,
              videoUrls,
            },
          });
      for (const [kind, asset] of [
        [ProjectAssetKind.PROJECT_IMAGE, projectImage],
        [ProjectAssetKind.PLAN_IMAGE, planImage],
      ] as const) {
        if (!asset) continue;
        await tx.projectAsset.deleteMany({
          where: { ventureId: project.id, kind },
        });
        await tx.projectAsset.create({
          data: { ventureId: project.id, kind, ...asset },
        });
      }
      if (otherImages.length)
        await tx.projectAsset.createMany({
          data: otherImages.map((asset) => ({
            ventureId: project.id,
            kind: ProjectAssetKind.OTHER_IMAGE,
            ...asset,
          })),
        });
    });
    revalidatePath("/projects");
    revalidatePath("/plots");
    revalidatePath("/");
    return { ok: true };
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Unable to save project.",
    };
  }
}

export async function deleteProject(id: string): Promise<ProjectResult> {
  try {
    await requireAdmin();
    await db.venture.delete({ where: { id } });
    revalidatePath("/projects");
    revalidatePath("/plots");
    revalidatePath("/");
    return { ok: true };
  } catch {
    return {
      error:
        "Projects with plots cannot be deleted. Remove or reassign their plots first.",
    };
  }
}
