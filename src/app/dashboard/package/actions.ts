"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function requestPackageChange(clientPackageId: string, requestedPackageId: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const { error } = await supabase
    .from("client_packages")
    .update({
      requested_package_id: requestedPackageId,
      change_requested_at: new Date().toISOString(),
      status: "pending_change",
    })
    .eq("id", clientPackageId);

  if (error) return { success: false, error: error.message };

  await logAudit(supabase, {
    userId: user.id,
    action: "package.change_requested",
    entityType: "client_packages",
    entityId: clientPackageId,
    metadata: { requestedPackageId },
  });

  revalidatePath("/dashboard/package");
  return { success: true };
}
