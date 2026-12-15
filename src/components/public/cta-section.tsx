import { Button } from "@/components/ui/button";

export function CtaSection({
  title = "Ready to grow with Gentecx?",
  description = "Tell us about your business and we'll put together a plan within 48 hours.",
}: {
  title?: string;
  description?: string;
}) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
      <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-[var(--color-ink)] px-8 py-16 text-center sm:px-16">
        <div
          className="pointer-events-none absolute -right-24 -top-24 size-72 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #C635B8, transparent 70%)" }}
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full opacity-30 blur-3xl"
          style={{ background: "radial-gradient(circle, #7C3AED, transparent 70%)" }}
        />
        <h2 className="relative font-display text-3xl font-bold text-white md:text-4xl">{title}</h2>
        <p className="relative mx-auto mt-4 max-w-xl text-white/70">{description}</p>
        <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3">
          <Button href="/contact" size="lg">
            Start Your Project
          </Button>
          <Button href="/services" variant="outline" size="lg" className="border-white/20 text-white hover:border-white hover:text-white">
            Explore Our Services
          </Button>
        </div>
      </div>
    </section>
  );
}
