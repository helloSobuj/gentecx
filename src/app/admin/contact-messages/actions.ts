"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";

export async function toggleHandled(id: string, handled: boolean) {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("contact_submissions").update({ handled }).eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/contact-messages");
  return { success: true };
}
