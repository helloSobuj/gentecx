import { getAllBlogPostsAdmin } from "@/lib/data/admin";
import { createClient } from "@/lib/supabase/server";
import { BlogAdminClient } from "./blog-admin-client";

export default async function AdminBlogPage() {
  const supabase = await createClient();
  const [posts, { data: categories }] = await Promise.all([
    getAllBlogPostsAdmin(),
    supabase.from("blog_categories").select("*").order("name"),
  ]);
  return <BlogAdminClient posts={posts} categories={categories ?? []} />;
}
