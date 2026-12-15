"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";
import { notifyBusiness } from "@/lib/notify";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function setBusinessStatus(businessId: string, status: "active" | "inactive"): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();

  const { error } = await supabase.from("businesses").update({ status }).eq("id", businessId);
  if (error) return { success: false, error: error.message };

  await logAudit(supabase, { userId: ctx.userId, action: `client.${status}`, entityType: "businesses", entityId: businessId });
  revalidatePath("/admin/clients");
  revalidatePath(`/admin/clients/${businessId}`);
  return { success: true };
}

export async function assignPackage(businessId: string, packageId: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();

  if (!packageId) return { success: false, error: "Select a package." };

  // Close out any previous package so the client only ever has one active.
  await supabase
    .from("client_packages")
    .update({ status: "ended", requested_package_id: null })
    .eq("business_id", businessId)
    .neq("status", "ended");

  const { error } = await supabase.from("client_packages").insert({
    business_id: businessId,
    package_id: packageId,
    status: "active",
  });
  if (error) return { success: false, error: error.message };

  const { data: pkg } = await supabase.from("packages").select("name").eq("id", packageId).maybeSingle();
  await notifyBusiness(businessId, {
    type: "package_update",
    title: `Your package is now ${pkg?.name ?? "updated"}`,
    link: "/dashboard/package",
  });
  revalidatePath("/dashboard/package");
  revalidatePath("/dashboard");

  await logAudit(supabase, { userId: ctx.userId, action: "client.package_assigned", entityType: "businesses", entityId: businessId, metadata: { packageId } });
  revalidatePath(`/admin/clients/${businessId}`);
  return { success: true };
}

export async function assignService(businessId: string, serviceId: string, monthlyFee?: number): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();

  const { error } = await supabase.from("client_services").insert({
    business_id: businessId,
    service_id: serviceId,
    monthly_fee: monthlyFee ?? null,
  });
  if (error) return { success: false, error: error.message };

  const { data: svc } = await supabase.from("services").select("name").eq("id", serviceId).maybeSingle();
  await notifyBusiness(businessId, {
    type: "announcement",
    title: `New service added: ${svc?.name ?? "Service"}`,
    link: "/dashboard/services",
  });
  revalidatePath("/dashboard/services");
  revalidatePath("/dashboard");

  await logAudit(supabase, { userId: ctx.userId, action: "client.service_assigned", entityType: "businesses", entityId: businessId, metadata: { serviceId } });
  revalidatePath(`/admin/clients/${businessId}`);
  return { success: true };
}
