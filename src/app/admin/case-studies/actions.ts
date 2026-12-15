"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { caseStudySchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return caseStudySchema.safeParse({
    clientName: formData.get("clientName"),
    industry: formData.get("industry") || "",
    projectTitle: formData.get("projectTitle"),
    slug: formData.get("slug"),
    challenge: formData.get("challenge") || "",
    strategy: formData.get("strategy") || "",
    solution: formData.get("solution") || "",
    execution: formData.get("execution") || "",
    results: formData.get("results") || "",
    servicesUsed: formData.get("servicesUsed") || "",
    projectDuration: formData.get("projectDuration") || "",
    featured: formData.get("featured") === "on",
    status: formData.get("status"),
  });
}

function parseMetrics(formData: FormData) {
  const raw = formData.get("metrics")?.toString() ?? "";
  return raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, value] = line.split(":").map((s) => s.trim());
      return { label: label ?? line, value: value ?? "" };
    });
}

export async function createCaseStudy(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { data: created, error } = await supabase
    .from("case_studies")
    .insert({
      client_name: data.clientName,
      industry: data.industry || null,
      project_title: data.projectTitle,
      slug: data.slug,
      challenge: data.challenge || null,
      strategy: data.strategy || null,
      solution: data.solution || null,
      execution: data.execution || null,
      results: data.results || null,
      metrics: parseMetrics(formData),
      services_used: data.servicesUsed,
      project_duration: data.projectDuration || null,
      featured: data.featured,
      status: data.status,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "case_study.created", entityType: "case_studies", entityId: created.id });
  revalidatePath("/admin/case-studies");
  revalidatePublicContent();
  revalidatePath("/case-studies");
  return { success: true };
}

export async function updateCaseStudy(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { error } = await supabase
    .from("case_studies")
    .update({
      client_name: data.clientName,
      industry: data.industry || null,
      project_title: data.projectTitle,
      slug: data.slug,
      challenge: data.challenge || null,
      strategy: data.strategy || null,
      solution: data.solution || null,
      execution: data.execution || null,
      results: data.results || null,
      metrics: parseMetrics(formData),
      services_used: data.servicesUsed,
      project_duration: data.projectDuration || null,
      featured: data.featured,
      status: data.status,
    })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "case_study.updated", entityType: "case_studies", entityId: id });
  revalidatePath("/admin/case-studies");
  revalidatePublicContent();
  revalidatePath("/case-studies");
  return { success: true };
}

export async function deleteCaseStudy(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("case_studies").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "case_study.deleted", entityType: "case_studies", entityId: id });
  revalidatePath("/admin/case-studies");
  revalidatePublicContent();
  revalidatePath("/case-studies");
  return { success: true };
}
