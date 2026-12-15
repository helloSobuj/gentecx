import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  BlogPost,
  CaseStudy,
  Job,
  Package,
  Service,
  ServiceCategory,
  SiteSettings,
  Testimonial,
  TeamMember,
} from "@/types/database";

import { PUBLIC_CONTENT_TAG } from "@/lib/cache-tags";

const PUBLIC_CACHE_SECONDS = 60;

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings | null> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
    return data;
  },
  ["public-site-settings"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export const getServiceCategories = unstable_cache(
  async (): Promise<ServiceCategory[]> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("service_categories").select("*").order("display_order");
    return data ?? [];
  },
  ["public-service-categories"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export const getActiveServices = unstable_cache(
  async (): Promise<Service[]> => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("services")
      .select("*, service_categories(*)")
      .eq("status", "active")
      .order("display_order");
    return (data as unknown as Service[]) ?? [];
  },
  ["public-active-services"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

const getCachedServiceBySlug = unstable_cache(
  async (slug: string): Promise<Service | null> => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("services")
      .select("*, service_categories(*)")
      .eq("slug", slug)
      .eq("status", "active")
      .maybeSingle();
    return data as unknown as Service | null;
  },
  ["public-service-by-slug"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getServiceBySlug(slug: string): Promise<Service | null> {
  return getCachedServiceBySlug(slug);
}

export const getActivePackages = unstable_cache(
  async (): Promise<Package[]> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("packages").select("*").eq("status", "active").order("display_order");
    return data ?? [];
  },
  ["public-active-packages"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

const getCachedFeaturedTeam = unstable_cache(
  async (limit?: number): Promise<TeamMember[]> => {
    const supabase = createPublicClient();
    let query = supabase.from("team_members").select("*").eq("status", "active").order("display_order");
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return data ?? [];
  },
  ["public-featured-team"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getFeaturedTeam(limit?: number): Promise<TeamMember[]> {
  return getCachedFeaturedTeam(limit);
}

const getCachedFeaturedTestimonials = unstable_cache(
  async (limit?: number): Promise<Testimonial[]> => {
    const supabase = createPublicClient();
    let query = supabase
      .from("testimonials")
      .select("*")
      .eq("status", "active")
      .order("testimonial_date", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return data ?? [];
  },
  ["public-featured-testimonials"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getFeaturedTestimonials(limit?: number): Promise<Testimonial[]> {
  return getCachedFeaturedTestimonials(limit);
}

const getCachedPublishedBlogPosts = unstable_cache(
  async (limit?: number): Promise<BlogPost[]> => {
    const supabase = createPublicClient();
    let query = supabase
      .from("blog_posts")
      .select("*, blog_categories(*)")
      .eq("status", "published")
      .order("published_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as unknown as BlogPost[]) ?? [];
  },
  ["public-published-blog-posts"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getPublishedBlogPosts(limit?: number): Promise<BlogPost[]> {
  return getCachedPublishedBlogPosts(limit);
}

const getCachedBlogPostBySlug = unstable_cache(
  async (slug: string): Promise<BlogPost | null> => {
    const supabase = createPublicClient();
    const { data } = await supabase
      .from("blog_posts")
      .select("*, blog_categories(*)")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();
    return data as unknown as BlogPost | null;
  },
  ["public-blog-post-by-slug"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getBlogPostBySlug(slug: string): Promise<BlogPost | null> {
  return getCachedBlogPostBySlug(slug);
}

const getCachedPublishedCaseStudies = unstable_cache(
  async (limit?: number): Promise<CaseStudy[]> => {
    const supabase = createPublicClient();
    let query = supabase.from("case_studies").select("*").eq("status", "published").order("created_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data } = await query;
    return (data as unknown as CaseStudy[]) ?? [];
  },
  ["public-published-case-studies"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getPublishedCaseStudies(limit?: number): Promise<CaseStudy[]> {
  return getCachedPublishedCaseStudies(limit);
}

const getCachedCaseStudyBySlug = unstable_cache(
  async (slug: string): Promise<CaseStudy | null> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("case_studies").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    return data as unknown as CaseStudy | null;
  },
  ["public-case-study-by-slug"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudy | null> {
  return getCachedCaseStudyBySlug(slug);
}

export const getPublishedJobs = unstable_cache(
  async (): Promise<Job[]> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("jobs").select("*").eq("status", "published").order("created_at", { ascending: false });
    return (data as unknown as Job[]) ?? [];
  },
  ["public-published-jobs"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

const getCachedJobBySlug = unstable_cache(
  async (slug: string): Promise<Job | null> => {
    const supabase = createPublicClient();
    const { data } = await supabase.from("jobs").select("*").eq("slug", slug).eq("status", "published").maybeSingle();
    return data as unknown as Job | null;
  },
  ["public-job-by-slug"],
  { revalidate: PUBLIC_CACHE_SECONDS, tags: [PUBLIC_CONTENT_TAG] }
);

export async function getJobBySlug(slug: string): Promise<Job | null> {
  return getCachedJobBySlug(slug);
}
