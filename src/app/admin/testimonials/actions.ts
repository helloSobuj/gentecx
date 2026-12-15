"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { testimonialSchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return testimonialSchema.safeParse({
    clientName: formData.get("clientName"),
    company: formData.get("company") || "",
    position: formData.get("position") || "",
    review: formData.get("review"),
    rating: formData.get("rating"),
    projectService: formData.get("projectService") || "",
    featured: formData.get("featured") === "on",
    status: formData.get("status"),
  });
}

export async function createTestimonial(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { data: created, error } = await supabase
    .from("testimonials")
    .insert({
      client_name: data.clientName,
      company: data.company || null,
      position: data.position || null,
      review: data.review,
      rating: data.rating,
      project_service: data.projectService || null,
      featured: data.featured,
      status: data.status,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "testimonial.created", entityType: "testimonials", entityId: created.id });
  revalidatePath("/admin/testimonials");
  revalidatePublicContent();
  revalidatePath("/testimonials");
  return { success: true };
}

export async function updateTestimonial(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { error } = await supabase
    .from("testimonials")
    .update({
      client_name: data.clientName,
      company: data.company || null,
      position: data.position || null,
      review: data.review,
      rating: data.rating,
      project_service: data.projectService || null,
      featured: data.featured,
      status: data.status,
    })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "testimonial.updated", entityType: "testimonials", entityId: id });
  revalidatePath("/admin/testimonials");
  revalidatePublicContent();
  revalidatePath("/testimonials");
  return { success: true };
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("testimonials").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "testimonial.deleted", entityType: "testimonials", entityId: id });
  revalidatePath("/admin/testimonials");
  revalidatePublicContent();
  revalidatePath("/testimonials");
  return { success: true };
}
