"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function updateApplicationStage(applicationId: string, stage: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("job_applications").update({ stage }).eq("id", applicationId);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "application.stage_changed", entityType: "job_applications", entityId: applicationId, metadata: { stage } });
  revalidatePath("/admin/applications");
  return { success: true };
}

export async function updateApplicationNotes(applicationId: string, notes: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("job_applications").update({ internal_notes: notes }).eq("id", applicationId);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/applications");
  return { success: true };
}
