import type { Metadata } from "next";
import { getActiveServices, getServiceCategories } from "@/lib/data/public";
import { ServiceListItem } from "@/components/public/service-package-cards";
import { CtaSection } from "@/components/public/cta-section";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Services",
  description: "Digital marketing strategy, paid advertising, SEO, content, design and web development services.",
};

export default async function ServicesPage() {
  const [services, categories] = await Promise.all([getActiveServices(), getServiceCategories()]);

  const grouped = [
    ...categories.map((category) => ({
      category,
      services: services.filter((s) => s.category_id === category.id),
    })),
    {
      category: { id: "uncategorized", name: "Other Services" },
      services: services.filter((s) => !s.category_id),
    },
  ].filter((g) => g.services.length > 0);

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Services</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Every channel. One coordinated strategy.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--muted)]">
          Explore what we do, organized by discipline. Every service can stand alone or combine into a full-service
          package.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {grouped.length === 0 ? (
          <EmptyState title="Services coming soon" description="Add services from the admin dashboard to display them here." />
        ) : (
          <div className="space-y-16">
            {grouped.map(({ category, services: categoryServices }) => (
              <div key={category.id}>
                <h2 className="font-display text-2xl font-bold text-[var(--fg)]">{category.name}</h2>
                <div className="mt-4 grid gap-x-12 lg:grid-cols-2">
                  {categoryServices.map((service) => (
                    <ServiceListItem key={service.id} service={service} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <CtaSection />
    </>
  );
}
