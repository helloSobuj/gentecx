import type { Metadata } from "next";
import { getPublishedBlogPosts } from "@/lib/data/public";
import { BlogPostCard } from "@/components/public/content-cards";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Blog",
  description: "Ideas on growth, strategy, SEO and paid media from the Gentecx team.",
};

export default async function BlogPage() {
  const posts = await getPublishedBlogPosts();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Blog</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Ideas on growth, strategy and craft.
        </h1>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {posts.length === 0 ? (
          <EmptyState title="No posts published yet" description="Publish posts from the admin dashboard to display them here." />
        ) : (
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogPostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
