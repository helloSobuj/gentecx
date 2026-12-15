"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { logAudit } from "@/lib/audit";

export interface OnboardingResult {
  success: boolean;
  error?: string;
}

/** Creates the business row on step 1 if it doesn't exist yet, or updates it on later steps. */
export async function saveOnboardingStep(step: number, formData: FormData): Promise<OnboardingResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const { data: existing } = await supabase
    .from("businesses")
    .select("id, brand_info, social_links")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (step === 1) {
    const name = formData.get("business_name")?.toString().trim() ?? "";
    if (name.length < 2) return { success: false, error: "Please enter your business name." };
  }

  const patch: Record<string, unknown> = { onboarding_step: step };

  const fields = [
    "business_name",
    "category",
    "website",
    "phone",
    "email",
    "address",
    "description",
    "target_audience",
    "target_location",
  ];
  for (const field of fields) {
    const value = formData.get(field);
    if (value !== null) patch[field] = value.toString().trim() || null;
  }
  if (typeof patch.website === "string" && !/^https?:\/\//i.test(patch.website)) {
    patch.website = `https://${patch.website}`;
  }
  if (step === 1 && !patch.business_name) delete patch.business_name;

  const socialFacebook = formData.get("social_facebook");
  const socialInstagram = formData.get("social_instagram");
  const socialLinkedin = formData.get("social_linkedin");
  if (socialFacebook || socialInstagram || socialLinkedin) {
    patch.social_links = {
      ...((existing?.social_links as Record<string, unknown> | null) ?? {}),
      facebook: socialFacebook?.toString() || undefined,
      instagram: socialInstagram?.toString() || undefined,
      linkedin: socialLinkedin?.toString() || undefined,
    };
  }

  const notes = formData.get("additional_notes");
  const interestedServices = formData.getAll("interested_services").map((v) => v.toString());
  const goals = formData.get("goals");
  // Merge into existing brand_info -- each step only sends ITS fields, and
  // overwriting the whole object here used to wipe the goals/services saved
  // in step 4 when the notes from step 6 were submitted.
  if (notes !== null || goals !== null || step === 4) {
    const prev = (existing?.brand_info as Record<string, unknown> | null) ?? {};
    const next: Record<string, unknown> = { ...prev };
    if (notes !== null) next.additional_notes = notes.toString().trim() || undefined;
    if (goals !== null) next.goals = goals.toString().trim() || undefined;
    if (step === 4) next.interested_services = interestedServices;
    patch.brand_info = next;
  }

  const logo = formData.get("logo") as File | null;

  let businessId = existing?.id as string | undefined;

  if (!businessId) {
    const { data: created, error: createError } = await supabase
      .from("businesses")
      .insert({ owner_id: user.id, business_name: patch.business_name || "My Business", ...patch })
      .select("id")
      .single();
    if (createError) return { success: false, error: createError.message };
    businessId = created.id;
  } else {
    const { error: updateError } = await supabase.from("businesses").update(patch).eq("id", businessId);
    if (updateError) return { success: false, error: updateError.message };
  }

  if (logo && logo.size > 0 && businessId) {
    if (logo.size > 5 * 1024 * 1024) return { success: false, error: "Logo must be smaller than 5 MB." };
    const ext = (logo.name.split(".").pop() || "png").toLowerCase();
    const path = `${businessId}/logo.${ext}`;
    const { error: uploadError } = await supabase.storage.from("business-logos").upload(path, logo, {
      upsert: true,
      contentType: logo.type,
    });
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from("business-logos").getPublicUrl(path);
      await supabase.from("businesses").update({ logo_url: urlData.publicUrl }).eq("id", businessId);
    }
  }

  return { success: true };
}

export async function completeOnboarding(): Promise<OnboardingResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const { error } = await supabase
    .from("businesses")
    .update({ onboarding_completed: true, onboarding_step: 6 })
    .eq("owner_id", user.id);

  if (error) return { success: false, error: error.message };

  await logAudit(supabase, { userId: user.id, action: "onboarding.completed" });
  revalidatePath("/dashboard", "layout");
  return { success: true };
}
