import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { BlogPost, CaseStudy } from "@/types/database";
import { formatDate } from "@/lib/utils";

export function BlogPostCard({ post }: { post: BlogPost }) {
  return (
    <Link href={`/blog/${post.slug}`} className="group block">
      <div className="aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-soft-pink)]">
        {post.featured_image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.featured_image} alt={post.title} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
        )}
      </div>
      <div className="mt-4">
        <div className="flex items-center gap-3 text-xs text-[var(--muted)]">
          {post.blog_categories?.name && <span className="text-[var(--color-magenta)]">{post.blog_categories.name}</span>}
          <span>{formatDate(post.published_at)}</span>
          {post.reading_time && <span>{post.reading_time} min read</span>}
        </div>
        <h3 className="mt-2 font-display text-lg font-semibold text-[var(--fg)] group-hover:text-[var(--color-magenta)]">
          {post.title}
        </h3>
        {post.excerpt && <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{post.excerpt}</p>}
      </div>
    </Link>
  );
}

export function CaseStudyCard({ study, size = "md" }: { study: CaseStudy; size?: "md" | "lg" }) {
  return (
    <Link
      href={`/case-studies/${study.slug}`}
      className="group relative flex flex-col justify-end overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--navy)] p-8"
      style={{
        minHeight: size === "lg" ? 380 : 280,
        background: "linear-gradient(160deg, #0B1020 0%, #1a1032 100%)",
      }}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-white/50">{study.industry}</p>
      <h3 className="mt-2 font-display text-2xl font-bold text-white">{study.project_title}</h3>
      <p className="mt-1 text-sm text-white/60">{study.client_name}</p>

      <div className="mt-6 flex flex-wrap gap-4">
        {study.metrics.slice(0, 3).map((m) => (
          <div key={m.label}>
            <p className="font-display text-xl font-bold brand-gradient-text">{m.value}</p>
            <p className="text-xs text-white/50">{m.label}</p>
          </div>
        ))}
      </div>

      <ArrowUpRight className="absolute right-6 top-6 size-5 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
    </Link>
  );
}
