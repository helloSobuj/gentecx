"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function updateSiteSettings(formData: FormData): Promise<ActionResult> {
  const ctx = await requireAdmin();
  const supabase = await createClient();

  const patch = {
    company_name: formData.get("company_name")?.toString() || "Gentecx",
    phone: formData.get("phone")?.toString() || null,
    email: formData.get("email")?.toString() || null,
    address: formData.get("address")?.toString() || null,
    footer_text: formData.get("footer_text")?.toString() || null,
    google_map_embed: formData.get("google_map_embed")?.toString() || null,
    ga4_id: formData.get("ga4_id")?.toString() || null,
    gtm_id: formData.get("gtm_id")?.toString() || null,
    meta_pixel_id: formData.get("meta_pixel_id")?.toString() || null,
    social_links: {
      facebook: formData.get("social_facebook")?.toString() || undefined,
      instagram: formData.get("social_instagram")?.toString() || undefined,
      linkedin: formData.get("social_linkedin")?.toString() || undefined,
    },
  };

  const { error } = await supabase.from("site_settings").update(patch).eq("id", 1);
  if (error) return { success: false, error: error.message };

  await logAudit(supabase, { userId: ctx.userId, action: "settings.updated", entityType: "site_settings", entityId: "1" });
  revalidatePath("/admin/settings");
  revalidatePublicContent();
  revalidatePath("/", "layout");
  return { success: true };
}
