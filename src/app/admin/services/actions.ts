"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { serviceSchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return serviceSchema.safeParse({
    name: formData.get("name"),
    slug: formData.get("slug"),
    categoryId: formData.get("categoryId") || "",
    description: formData.get("description") || "",
    features: formData.get("features") || "",
    icon: formData.get("icon") || "",
    startingPrice: formData.get("startingPrice") || undefined,
    status: formData.get("status"),
    seoTitle: formData.get("seoTitle") || "",
    seoDescription: formData.get("seoDescription") || "",
  });
}

export async function createService(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { data } = parsed;

  const { data: created, error } = await supabase
    .from("services")
    .insert({
      name: data.name,
      slug: data.slug,
      category_id: data.categoryId || null,
      description: data.description || null,
      features: data.features,
      icon: data.icon || null,
      starting_price: data.startingPrice ?? null,
      status: data.status,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "service.created", entityType: "services", entityId: created.id });
  revalidatePath("/admin/services");
  revalidatePublicContent();
  revalidatePath("/services");
  return { success: true };
}

export async function updateService(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { data } = parsed;

  const { error } = await supabase
    .from("services")
    .update({
      name: data.name,
      slug: data.slug,
      category_id: data.categoryId || null,
      description: data.description || null,
      features: data.features,
      icon: data.icon || null,
      starting_price: data.startingPrice ?? null,
      status: data.status,
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
    })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "service.updated", entityType: "services", entityId: id });
  revalidatePath("/admin/services");
  revalidatePublicContent();
  revalidatePath("/services");
  return { success: true };
}

export async function deleteService(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("services").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "service.deleted", entityType: "services", entityId: id });
  revalidatePath("/admin/services");
  revalidatePublicContent();
  revalidatePath("/services");
  return { success: true };
}
