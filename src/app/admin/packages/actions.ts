"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { packageSchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return packageSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description") || "",
    monthlyPrice: formData.get("monthlyPrice"),
    setupFee: formData.get("setupFee") || 0,
    deliverables: formData.get("deliverables") || "",
    duration: formData.get("duration") || "",
    revisionPolicy: formData.get("revisionPolicy") || "",
    featured: formData.get("featured") === "on",
    status: formData.get("status"),
  });
}

export async function createPackage(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { data: created, error } = await supabase
    .from("packages")
    .insert({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      monthly_price: data.monthlyPrice,
      setup_fee: data.setupFee,
      deliverables: data.deliverables,
      duration: data.duration || null,
      revision_policy: data.revisionPolicy || null,
      featured: data.featured,
      status: data.status,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "package.created", entityType: "packages", entityId: created.id });
  revalidatePath("/admin/packages");
  revalidatePublicContent();
  revalidatePath("/packages");
  return { success: true };
}

export async function updatePackage(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { error } = await supabase
    .from("packages")
    .update({
      name: data.name,
      slug: data.slug,
      description: data.description || null,
      monthly_price: data.monthlyPrice,
      setup_fee: data.setupFee,
      deliverables: data.deliverables,
      duration: data.duration || null,
      revision_policy: data.revisionPolicy || null,
      featured: data.featured,
      status: data.status,
    })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "package.updated", entityType: "packages", entityId: id });
  revalidatePath("/admin/packages");
  revalidatePublicContent();
  revalidatePath("/packages");
  return { success: true };
}

export async function deletePackage(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("packages").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "package.deleted", entityType: "packages", entityId: id });
  revalidatePath("/admin/packages");
  revalidatePublicContent();
  revalidatePath("/packages");
  return { success: true };
}
