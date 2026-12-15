import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCaseStudyBySlug } from "@/lib/data/public";
import { CtaSection } from "@/components/public/cta-section";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = await getCaseStudyBySlug(slug);
  if (!study) return {};
  return { title: study.project_title, description: study.challenge ?? undefined };
}

export default async function CaseStudyDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = await getCaseStudyBySlug(slug);
  if (!study) notFound();

  const sections = [
    { title: "The challenge", body: study.challenge },
    { title: "Our strategy", body: study.strategy },
    { title: "The solution", body: study.solution },
    { title: "Execution", body: study.execution },
    { title: "Results", body: study.results },
  ].filter((s) => s.body);

  return (
    <>
      <section
        className="px-6 py-20 lg:px-8"
        style={{ background: "linear-gradient(160deg, #0B1020 0%, #1a1032 100%)" }}
      >
        <div className="mx-auto max-w-4xl text-white">
          <p className="text-sm font-medium uppercase tracking-wide text-white/50">{study.industry}</p>
          <h1 className="mt-3 font-display text-4xl font-bold sm:text-5xl">{study.project_title}</h1>
          <p className="mt-3 text-white/60">
            {study.client_name} {study.project_duration && `· ${study.project_duration}`}
          </p>

          {study.metrics.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-10 border-t border-white/10 pt-8">
              {study.metrics.map((m) => (
                <div key={m.label}>
                  <p className="font-display text-3xl font-bold brand-gradient-text">{m.value}</p>
                  <p className="text-sm text-white/50">{m.label}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <article className="mx-auto max-w-3xl space-y-10 px-6 py-16 lg:px-8">
        {sections.map((section) => (
          <div key={section.title}>
            <h2 className="font-display text-xl font-bold text-[var(--fg)]">{section.title}</h2>
            <p className="mt-3 leading-relaxed text-[var(--muted)]">{section.body}</p>
          </div>
        ))}

        {study.services_used.length > 0 && (
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--fg)]">Services used</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {study.services_used.map((s) => (
                <span key={s} className="rounded-full bg-[var(--color-soft-pink)] px-3 py-1 text-sm text-[var(--color-magenta-dark)]">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {study.testimonial && (
          <blockquote className="border-l-2 border-[var(--color-magenta)] pl-6 font-display text-lg italic text-[var(--fg)]">
            &ldquo;{study.testimonial}&rdquo;
          </blockquote>
        )}
      </article>

      <CtaSection title="Want results like this?" description="Let's talk about what's possible for your business." />
    </>
  );
}
