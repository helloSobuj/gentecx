import type { MetadataRoute } from "next";
import { getActiveServices, getPublishedBlogPosts, getPublishedCaseStudies, getPublishedJobs } from "@/lib/data/public";

const staticRoutes = [
  "",
  "/about",
  "/services",
  "/packages",
  "/team",
  "/testimonials",
  "/blog",
  "/case-studies",
  "/careers",
  "/contact",
  "/privacy",
  "/terms",
  "/cookies",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  const [services, posts, caseStudies, jobs] = await Promise.all([
    getActiveServices(),
    getPublishedBlogPosts(),
    getPublishedCaseStudies(),
    getPublishedJobs(),
  ]);

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }));

  const serviceEntries: MetadataRoute.Sitemap = services.map((s) => ({
    url: `${baseUrl}/services/${s.slug}`,
    lastModified: s.updated_at,
  }));

  const postEntries: MetadataRoute.Sitemap = posts.map((p) => ({
    url: `${baseUrl}/blog/${p.slug}`,
    lastModified: p.updated_at,
  }));

  const caseStudyEntries: MetadataRoute.Sitemap = caseStudies.map((c) => ({
    url: `${baseUrl}/case-studies/${c.slug}`,
    lastModified: c.updated_at,
  }));

  const jobEntries: MetadataRoute.Sitemap = jobs.map((j) => ({
    url: `${baseUrl}/careers/${j.slug}`,
    lastModified: j.updated_at,
  }));

  return [...staticEntries, ...serviceEntries, ...postEntries, ...caseStudyEntries, ...jobEntries];
}
