import type { Metadata } from "next";
import { getPublishedCaseStudies } from "@/lib/data/public";
import { CaseStudyCard } from "@/components/public/content-cards";
import { CtaSection } from "@/components/public/cta-section";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Case Studies",
  description: "Real results Gentecx has delivered for clients across industries.",
};

export default async function CaseStudiesPage() {
  const caseStudies = await getPublishedCaseStudies();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Case Studies</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Results, not just deliverables.
        </h1>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {caseStudies.length === 0 ? (
          <EmptyState title="Case studies coming soon" description="Publish case studies from the admin dashboard to display them here." />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {caseStudies.map((study) => (
              <CaseStudyCard key={study.id} study={study} size="lg" />
            ))}
          </div>
        )}
      </section>

      <CtaSection />
    </>
  );
}
