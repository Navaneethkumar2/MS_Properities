"use server";

import { redirect } from "next/navigation";
import { operation, type OperationResult } from "../operations/actions";

export async function saveCadre(state: OperationResult, form: FormData) {
  form.set("kind", "cadre");
  const result = await operation(state, form);
  if (result.ok) redirect("/cadres/manage");
  return result;
}

export async function deleteCadre(id: string): Promise<OperationResult> {
  const form = new FormData();
  form.set("kind", "deleteCadre");
  form.set("id", id);
  return operation({}, form);
}
