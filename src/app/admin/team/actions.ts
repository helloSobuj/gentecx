"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { teamMemberSchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return teamMemberSchema.safeParse({
    fullName: formData.get("fullName"),
    designation: formData.get("designation"),
    department: formData.get("department") || "",
    bio: formData.get("bio") || "",
    experienceYears: formData.get("experienceYears") || undefined,
    skills: formData.get("skills") || "",
    rating: formData.get("rating") || undefined,
    featured: formData.get("featured") === "on",
    status: formData.get("status"),
  });
}

export async function createTeamMember(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  let photoUrl: string | null = null;
  const photo = formData.get("photo") as File | null;

  const { data: created, error } = await supabase
    .from("team_members")
    .insert({
      full_name: data.fullName,
      designation: data.designation,
      department: data.department || null,
      bio: data.bio || null,
      experience_years: data.experienceYears ?? null,
      skills: data.skills,
      rating: data.rating ?? null,
      featured: data.featured,
      status: data.status,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  if (photo && photo.size > 0) {
    const ext = photo.name.split(".").pop();
    const path = `${created.id}/photo.${ext}`;
    const { error: uploadError } = await supabase.storage.from("media").upload(path, photo, { upsert: true, contentType: photo.type });
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from("media").getPublicUrl(path);
      photoUrl = urlData.publicUrl;
      await supabase.from("team_members").update({ photo_url: photoUrl }).eq("id", created.id);
    }
  }

  await logAudit(supabase, { userId: ctx.userId, action: "team.created", entityType: "team_members", entityId: created.id });
  revalidatePath("/admin/team");
  revalidatePublicContent();
  revalidatePath("/team");
  return { success: true };
}

export async function updateTeamMember(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const patch: Record<string, unknown> = {
    full_name: data.fullName,
    designation: data.designation,
    department: data.department || null,
    bio: data.bio || null,
    experience_years: data.experienceYears ?? null,
    skills: data.skills,
    rating: data.rating ?? null,
    featured: data.featured,
    status: data.status,
  };

  const photo = formData.get("photo") as File | null;
  if (photo && photo.size > 0) {
    const ext = photo.name.split(".").pop();
    const path = `${id}/photo.${ext}`;
    const { error: uploadError } = await supabase.storage.from("media").upload(path, photo, { upsert: true, contentType: photo.type });
    if (!uploadError) {
      const { data: urlData } = supabase.storage.from("media").getPublicUrl(path);
      patch.photo_url = urlData.publicUrl;
    }
  }

  const { error } = await supabase.from("team_members").update(patch).eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "team.updated", entityType: "team_members", entityId: id });
  revalidatePath("/admin/team");
  revalidatePublicContent();
  revalidatePath("/team");
  return { success: true };
}

export async function deleteTeamMember(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("team_members").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "team.deleted", entityType: "team_members", entityId: id });
  revalidatePath("/admin/team");
  revalidatePublicContent();
  revalidatePath("/team");
  return { success: true };
}
