"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function updateBusiness(businessId: string, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();

  const patch: Record<string, unknown> = {
    business_name: formData.get("business_name")?.toString() || undefined,
    category: formData.get("category")?.toString() || null,
    website: formData.get("website")?.toString() || null,
    phone: formData.get("phone")?.toString() || null,
    email: formData.get("email")?.toString() || null,
    address: formData.get("address")?.toString() || null,
    description: formData.get("description")?.toString() || null,
    target_audience: formData.get("target_audience")?.toString() || null,
    target_location: formData.get("target_location")?.toString() || null,
    social_links: {
      facebook: formData.get("social_facebook")?.toString() || undefined,
      instagram: formData.get("social_instagram")?.toString() || undefined,
      linkedin: formData.get("social_linkedin")?.toString() || undefined,
    },
  };

  const logo = formData.get("logo") as File | null;
  if (logo && logo.size > 0) {
    const ext = logo.name.split(".").pop();
    const path = `${businessId}/logo.${ext}`;
    const { error: uploadError } = await supabase.storage.from("business-logos").upload(path, logo, {
      upsert: true,
      contentType: logo.type,
    });
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from("business-logos").getPublicUrl(path);
      patch.logo_url = urlData.publicUrl;
    }
  }

  const { error } = await supabase.from("businesses").update(patch).eq("id", businessId);
  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard/business");
  return { success: true };
}
