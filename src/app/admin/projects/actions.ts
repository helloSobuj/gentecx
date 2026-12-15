"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";
import { notifyBusiness } from "@/lib/notify";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const projectSchema = z.object({
  businessId: z.string().uuid("Select a client"),
  serviceId: z.string().uuid().optional().or(z.literal("")),
  title: z.string().trim().min(2, "Enter a project title").max(200),
  description: z.string().trim().max(5000).optional().or(z.literal("")),
  status: z.enum(["planning", "in_progress", "review", "completed", "on_hold"]),
  startDate: z.string().optional().or(z.literal("")),
  deadline: z.string().optional().or(z.literal("")),
  budget: z.coerce.number().min(0).optional(),
  progress: z.coerce.number().int().min(0).max(100).default(0),
});

function parse(formData: FormData) {
  return projectSchema.safeParse({
    businessId: formData.get("businessId"),
    serviceId: formData.get("serviceId") || "",
    title: formData.get("title"),
    description: formData.get("description") || "",
    status: formData.get("status") || "planning",
    startDate: formData.get("startDate") || "",
    deadline: formData.get("deadline") || "",
    budget: formData.get("budget") || undefined,
    progress: formData.get("progress") || 0,
  });
}

function toRow(d: z.infer<typeof projectSchema>) {
  return {
    business_id: d.businessId,
    service_id: d.serviceId || null,
    title: d.title,
    description: d.description || null,
    status: d.status,
    start_date: d.startDate || null,
    deadline: d.deadline || null,
    budget: d.budget ?? null,
    progress: d.status === "completed" ? 100 : d.progress,
  };
}

function revalidate() {
  revalidatePath("/admin/projects");
  revalidatePath("/dashboard/projects");
  revalidatePath("/dashboard");
}

export async function createProject(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { data: created, error } = await supabase.from("projects").insert(toRow(parsed.data)).select("id").single();
  if (error) return { success: false, error: error.message };

  await Promise.all([
    logAudit(supabase, { userId: ctx.userId, action: "project.created", entityType: "projects", entityId: created.id }),
    notifyBusiness(parsed.data.businessId, {
      type: "project_update",
      title: `New project: ${parsed.data.title}`,
      message: "Your Gentecx team has started a new project for you.",
      link: `/dashboard/projects/${created.id}`,
    }),
  ]);
  revalidate();
  return { success: true };
}

export async function updateProject(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { data: before } = await supabase.from("projects").select("status, progress").eq("id", id).maybeSingle();
  const row = toRow(parsed.data);
  const { error } = await supabase.from("projects").update(row).eq("id", id);
  if (error) return { success: false, error: error.message };

  const changed = before && (before.status !== row.status || before.progress !== row.progress);
  await Promise.all([
    logAudit(supabase, { userId: ctx.userId, action: "project.updated", entityType: "projects", entityId: id }),
    changed
      ? notifyBusiness(parsed.data.businessId, {
          type: "project_update",
          title: `Project update: ${parsed.data.title}`,
          message: `Status: ${row.status.replace(/_/g, " ")} · Progress: ${row.progress}%`,
          link: `/dashboard/projects/${id}`,
        })
      : Promise.resolve(),
  ]);
  revalidate();
  revalidatePath(`/dashboard/projects/${id}`);
  return { success: true };
}

export async function deleteProject(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "project.deleted", entityType: "projects", entityId: id });
  revalidate();
  return { success: true };
}
