import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { getServiceBySlug } from "@/lib/data/public";
import { Button } from "@/components/ui/button";
import { CtaSection } from "@/components/public/cta-section";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) return {};
  return {
    title: service.seo_title || service.name,
    description: service.seo_description || service.description || undefined,
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = await getServiceBySlug(slug);
  if (!service) notFound();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 lg:px-8 lg:pt-24">
        {service.service_categories?.name && (
          <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">{service.service_categories.name}</p>
        )}
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">{service.name}</h1>
        {service.description && <p className="mt-6 max-w-2xl text-lg text-[var(--muted)]">{service.description}</p>}
        {service.starting_price && (
          <p className="mt-4 text-sm text-[var(--muted)]">Starting from ${service.starting_price}/month</p>
        )}
        <div className="mt-8">
          <Button href="/contact" size="lg">
            Get started
          </Button>
        </div>
      </section>

      {service.features?.length > 0 && (
        <section className="mx-auto max-w-4xl px-6 py-16 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-[var(--fg)]">What's included</h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2">
            {service.features.map((feature) => (
              <li key={feature} className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border)] p-4">
                <Check className="mt-0.5 size-5 shrink-0 text-[var(--color-magenta)]" />
                <span className="text-sm text-[var(--fg)]">{feature}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <CtaSection />
    </>
  );
}
