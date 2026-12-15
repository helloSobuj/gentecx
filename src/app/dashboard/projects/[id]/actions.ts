"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addProjectComment(projectId: string, message: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };
  if (!message.trim()) return { success: false, error: "Comment can't be empty." };

  const { error } = await supabase.from("project_comments").insert({
    project_id: projectId,
    author_id: user.id,
    message: message.trim(),
  });

  if (error) return { success: false, error: error.message };

  revalidatePath(`/dashboard/projects/${projectId}`);
  return { success: true };
}
