import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getBlogPostBySlug, getPublishedBlogPosts } from "@/lib/data/public";
import { formatDate } from "@/lib/utils";
import { BlogPostCard } from "@/components/public/content-cards";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPostBySlug(slug);
  if (!post) return {};
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || undefined,
    openGraph: { images: post.featured_image ? [post.featured_image] : undefined },
  };
}

export default async function BlogDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getBlogPostBySlug(slug), getPublishedBlogPosts()]);
  if (!post) notFound();

  const related = allPosts.filter((p) => p.id !== post.id).slice(0, 3);

  return (
    <>
      <article className="mx-auto max-w-3xl px-6 pb-16 pt-16 lg:px-8 lg:pt-24">
        <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
          {post.blog_categories?.name && <span className="text-[var(--color-magenta)]">{post.blog_categories.name}</span>}
          <span>{formatDate(post.published_at)}</span>
          {post.reading_time && <span>{post.reading_time} min read</span>}
        </div>
        <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-[var(--fg)] sm:text-4xl">
          {post.title}
        </h1>
        {post.featured_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.featured_image} alt={post.title} className="mt-8 aspect-video w-full rounded-[var(--radius-card)] object-cover" />
        )}
        <div
          className="prose prose-neutral mt-10 max-w-none dark:prose-invert prose-headings:font-display prose-a:text-[var(--color-magenta)]"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />
      </article>

      {related.length > 0 && (
        <section className="border-t border-[var(--border)]">
          <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-[var(--fg)]">More from the blog</h2>
            <div className="mt-8 grid gap-8 sm:grid-cols-3">
              {related.map((p) => (
                <BlogPostCard key={p.id} post={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
