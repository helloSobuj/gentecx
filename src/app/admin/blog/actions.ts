"use server";

import { revalidatePath } from "next/cache";
import { revalidatePublicContent } from "@/lib/revalidate-public";
import { createClient } from "@/lib/supabase/server";
import { blogPostSchema } from "@/lib/validations/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";

export interface ActionResult {
  success: boolean;
  error?: string;
}

function parseForm(formData: FormData) {
  return blogPostSchema.safeParse({
    title: formData.get("title"),
    slug: formData.get("slug"),
    excerpt: formData.get("excerpt") || "",
    content: formData.get("content"),
    categoryId: formData.get("categoryId") || "",
    status: formData.get("status"),
    seoTitle: formData.get("seoTitle") || "",
    seoDescription: formData.get("seoDescription") || "",
    featured: formData.get("featured") === "on",
  });
}

function readingTimeFor(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export async function createBlogPost(formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { data: created, error } = await supabase
    .from("blog_posts")
    .insert({
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      content: data.content,
      category_id: data.categoryId || null,
      status: data.status,
      published_at: data.status === "published" ? new Date().toISOString() : null,
      reading_time: readingTimeFor(data.content),
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
      featured: data.featured,
      author_id: ctx.userId,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "blog.created", entityType: "blog_posts", entityId: created.id });
  revalidatePath("/admin/blog");
  revalidatePublicContent();
  revalidatePath("/blog");
  return { success: true };
}

export async function updateBlogPost(id: string, formData: FormData): Promise<ActionResult> {
  const ctx = await requireStaff();
  const parsed = parseForm(formData);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data } = parsed;

  const { data: existing } = await supabase.from("blog_posts").select("status, published_at").eq("id", id).maybeSingle();
  const publishedAt =
    data.status === "published" ? existing?.published_at ?? new Date().toISOString() : existing?.published_at ?? null;

  const { error } = await supabase
    .from("blog_posts")
    .update({
      title: data.title,
      slug: data.slug,
      excerpt: data.excerpt || null,
      content: data.content,
      category_id: data.categoryId || null,
      status: data.status,
      published_at: publishedAt,
      reading_time: readingTimeFor(data.content),
      seo_title: data.seoTitle || null,
      seo_description: data.seoDescription || null,
      featured: data.featured,
    })
    .eq("id", id);

  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "blog.updated", entityType: "blog_posts", entityId: id });
  revalidatePath("/admin/blog");
  revalidatePublicContent();
  revalidatePath("/blog");
  return { success: true };
}

export async function deleteBlogPost(id: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("blog_posts").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  await logAudit(supabase, { userId: ctx.userId, action: "blog.deleted", entityType: "blog_posts", entityId: id });
  revalidatePath("/admin/blog");
  revalidatePublicContent();
  revalidatePath("/blog");
  return { success: true };
}
