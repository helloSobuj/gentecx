"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { jobSchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return jobSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    department: formData.get("department"),
    location: formData.get("location"),
    employmentType: formData.get("employmentType"),
    experienceLevel: formData.get("experienceLevel") || "",
    salaryMin: formData.get("salaryMin") || undefined,
    salaryMax: formData.get("salaryMax") || undefined,
    description: formData.get("description"),
    responsibilities: formData.get("responsibilities") || "",
    requirements: formData.get("requirements") || "",
    skills: formData.get("skills") || "",
    benefits: formData.get("benefits") || "",
    deadline: formData.get("deadline") || "",
    openings: formData.get("openings") || 1,
    status: formData.get("status"),
  });
}

export async function createJob(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { data: created, error } = await supabase
    .from("jobs")
    .insert({
      title: data.title,
      slug: data.slug,
      department: data.department,
      location: data.location,
      employment_type: data.employmentType,
      experience_level: data.experienceLevel || null,
      salary_min: data.salaryMin ?? null,
      salary_max: data.salaryMax ?? null,
      description: data.description,
      responsibilities: data.responsibilities,
      requirements: data.requirements,
      skills: data.skills,
      benefits: data.benefits,
      deadline: data.deadline || null,
      openings: data.openings,
      status: data.status,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "job.created", entityType: "jobs", entityId: created.id });
  revalidatePath("/admin/careers");
  revalidatePublicContent();
  revalidatePath("/careers");
  return { success: true };
}

export async function updateJob(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { error } = await supabase
    .from("jobs")
    .update({
      title: data.title,
      slug: data.slug,
      department: data.department,
      location: data.location,
      employment_type: data.employmentType,
      experience_level: data.experienceLevel || null,
      salary_min: data.salaryMin ?? null,
      salary_max: data.salaryMax ?? null,
      description: data.description,
      responsibilities: data.responsibilities,
      requirements: data.requirements,
      skills: data.skills,
      benefits: data.benefits,
      deadline: data.deadline || null,
      openings: data.openings,
      status: data.status,
    })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "job.updated", entityType: "jobs", entityId: id });
  revalidatePath("/admin/careers");
  revalidatePublicContent();
  revalidatePath("/careers");
  return { success: true };
}

export async function deleteJob(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("jobs").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "job.deleted", entityType: "jobs", entityId: id });
  revalidatePath("/admin/careers");
  revalidatePublicContent();
  revalidatePath("/careers");
  return { success: true };
}
