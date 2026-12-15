"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";
import { notifyBusiness } from "@/lib/notify";
import { slugify } from "@/lib/utils";

export interface ActionResult {
  success: boolean;
  error?: string;
}

const metricSchema = z.object({
  label: z.string().trim().min(1).max(100),
  value: z.coerce.number(),
  unit: z.string().trim().max(10).optional().default(""),
  category: z.string().trim().max(30).optional().default("performance"),
});

const reportSchema = z.object({
  businessId: z.string().uuid("Select a client"),
  projectId: z.string().uuid().optional().or(z.literal("")),
  month: z.string().regex(/^\d{4}-\d{2}$/, "Select the report month"),
  campaignSummary: z.string().trim().max(10000).optional().or(z.literal("")),
  workCompleted: z.string().trim().max(10000).optional().or(z.literal("")),
  tasks: z.string().max(10000).optional().or(z.literal("")),
  nextMonthPlan: z.string().trim().max(10000).optional().or(z.literal("")),
  metrics: z.array(metricSchema).max(30),
});

function parse(formData: FormData) {
  let metrics: unknown = [];
  try {
    metrics = JSON.parse(String(formData.get("metrics") || "[]"));
  } catch {
    metrics = [];
  }
  const cleaned = Array.isArray(metrics)
    ? metrics.filter((m) => m && String(m.label ?? "").trim() !== "" && String(m.value ?? "").trim() !== "")
    : [];
  return reportSchema.safeParse({
    businessId: formData.get("businessId"),
    projectId: formData.get("projectId") || "",
    month: formData.get("month"),
    campaignSummary: formData.get("campaignSummary") || "",
    workCompleted: formData.get("workCompleted") || "",
    tasks: formData.get("tasks") || "",
    nextMonthPlan: formData.get("nextMonthPlan") || "",
    metrics: cleaned,
  });
}

function toRow(d: z.infer<typeof reportSchema>) {
  return {
    business_id: d.businessId,
    project_id: d.projectId || null,
    report_month: `${d.month}-01`,
    campaign_summary: d.campaignSummary || null,
    work_completed: d.workCompleted || null,
    tasks_completed: (d.tasks || "")
      .split("\n")
      .map((t) => t.trim())
      .filter(Boolean),
    next_month_plan: d.nextMonthPlan || null,
  };
}

/** Postgres treats NULL project_id as distinct, so guard duplicates for whole-account reports here. */
async function findDuplicate(
  supabase: Awaited<ReturnType<typeof createClient>>,
  d: z.infer<typeof reportSchema>,
  excludeId?: string
) {
  let q = supabase
    .from("work_reports")
    .select("id")
    .eq("business_id", d.businessId)
    .eq("report_month", `${d.month}-01`)
    .limit(1);
  q = d.projectId ? q.eq("project_id", d.projectId) : q.is("project_id", null);
  if (excludeId) q = q.neq("id", excludeId);
  const { data } = await q;
  return (data?.length ?? 0) > 0;
}

async function writeMetrics(
  supabase: Awaited<ReturnType<typeof createClient>>,
  reportId: string,
  metrics: z.infer<typeof metricSchema>[]
) {
  await supabase.from("report_metrics").delete().eq("report_id", reportId);
  if (metrics.length === 0) return null;
  const { error } = await supabase.from("report_metrics").insert(
    metrics.map((m, i) => ({
      report_id: reportId,
      metric_key: slugify(m.label) || `metric-${i + 1}`,
      metric_label: m.label,
      metric_value: m.value,
      unit: m.unit || null,
      category: m.category || "performance",
      display_order: i,
    }))
  );
  return error;
}

function revalidate(reportId?: string) {
  revalidatePath("/admin/reports");
  revalidatePath("/dashboard/reports");
  revalidatePath("/dashboard");
  if (reportId) revalidatePath(`/dashboard/reports/${reportId}`);
}

function friendly(message: string) {
  return message.includes("duplicate key")
    ? "A report for this client, project and month already exists — edit that one instead."
    : message;
}

export async function createReport(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  if (await findDuplicate(supabase, parsed.data)) return { success: false, error: friendly("duplicate key") };
  const { data: created, error } = await supabase
    .from("work_reports")
    .insert({ ...toRow(parsed.data), created_by: ctx.userId })
    .select("id")
    .single();
  if (error) return { success: false, error: friendly(error.message) };

  const metricsError = await writeMetrics(supabase, created.id, parsed.data.metrics);
  if (metricsError) return { success: false, error: `Report saved, but metrics failed: ${metricsError.message}` };

  const monthLabel = new Date(`${parsed.data.month}-01T00:00:00`).toLocaleString("en-US", { month: "long", year: "numeric" });
  await Promise.all([
    logAudit(supabase, { userId: ctx.userId, action: "report.created", entityType: "work_reports", entityId: created.id }),
    notifyBusiness(parsed.data.businessId, {
      type: "new_report",
      title: `Your ${monthLabel} report is ready`,
      message: parsed.data.campaignSummary?.slice(0, 140) || "A new monthly work report has been published.",
      link: `/dashboard/reports/${created.id}`,
    }),
  ]);
  revalidate(created.id);
  return { success: true };
}

export async function updateReport(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parse(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  if (await findDuplicate(supabase, parsed.data, id)) return { success: false, error: friendly("duplicate key") };
  const { error } = await supabase.from("work_reports").update(toRow(parsed.data)).eq("id", id);
  if (error) return { success: false, error: friendly(error.message) };

  const metricsError = await writeMetrics(supabase, id, parsed.data.metrics);
  if (metricsError) return { success: false, error: `Report saved, but metrics failed: ${metricsError.message}` };

  await logAudit(supabase, { userId: ctx.userId, action: "report.updated", entityType: "work_reports", entityId: id });
  revalidate(id);
  return { success: true };
}

export async function deleteReport(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("work_reports").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "report.deleted", entityType: "work_reports", entityId: id });
  revalidate();
  return { success: true };
}
