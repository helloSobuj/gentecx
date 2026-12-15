"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function uploadMedia(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();

  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) return { success: false, error: "Choose a file to upload." };

  const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`;
  const { error: uploadError } = await supabase.storage.from("media").upload(path, file, { contentType: file.type });
  if (uploadError) return { success: false, error: uploadError.message };

  const { data: urlData } = supabase.storage.from("media").getPublicUrl(path);

  const { error } = await supabase.from("media").insert({
    file_name: file.name,
    file_type: file.type,
    file_size: file.size,
    storage_path: path,
    url: urlData.publicUrl,
    uploaded_by: ctx.userId,
  });
  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/media");
  return { success: true };
}

export async function deleteMedia(id: string, storagePath: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createClient();

  await supabase.storage.from("media").remove([storagePath]);
  const { error } = await supabase.from("media").delete().eq("id", id);
  if (error) return { success: false, error: error.message };

  revalidatePath("/admin/media");
  return { success: true };
}
