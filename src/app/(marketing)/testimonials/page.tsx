import type { Metadata } from "next";
import { getFeaturedTestimonials } from "@/lib/data/public";
import { TestimonialBlock } from "@/components/public/team-testimonial-cards";
import { CtaSection } from "@/components/public/cta-section";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "What Gentecx clients say about working with us.",
};

export default async function TestimonialsPage() {
  const testimonials = await getFeaturedTestimonials();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Testimonials</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Client results, in their own words.
        </h1>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-16 lg:px-8">
        {testimonials.length === 0 ? (
          <EmptyState title="No testimonials yet" description="Add testimonials from the admin dashboard to display them here." />
        ) : (
          testimonials.map((t) => <TestimonialBlock key={t.id} testimonial={t} />)
        )}
      </section>

      <CtaSection />
    </>
  );
}
