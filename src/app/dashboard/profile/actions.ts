"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function updateProfile(formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const patch: Record<string, unknown> = {
    full_name: formData.get("full_name")?.toString() || undefined,
    phone: formData.get("phone")?.toString() || null,
  };

  const avatar = formData.get("avatar") as File | null;
  if (avatar && avatar.size > 0) {
    const ext = avatar.name.split(".").pop();
    const path = `${user.id}/avatar.${ext}`;
    const { error: uploadError } = await supabase.storage.from("avatars").upload(path, avatar, {
      upsert: true,
      contentType: avatar.type,
    });
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from("avatars").getPublicUrl(path);
      patch.avatar_url = urlData.publicUrl;
    }
  }

  const { error } = await supabase.from("profiles").update(patch).eq("id", user.id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/dashboard/profile");
  return { success: true };
}
