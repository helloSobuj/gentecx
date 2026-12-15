import type { Metadata } from "next";
import { SectionHeading } from "@/components/public/section-heading";
import { StatCounter } from "@/components/public/stat-counter";
import { CtaSection } from "@/components/public/cta-section";
import { Compass, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "About Us",
  description: "Gentecx's story, mission, values and approach to digital marketing.",
};

const values = [
  { title: "Client-first", description: "Every recommendation is judged by one question: does this move your business forward.", icon: HeartHandshake },
  { title: "Radical clarity", description: "Plain-language reporting. No vanity metrics, no jargon to hide behind.", icon: ShieldCheck },
  { title: "Craft over shortcuts", description: "We'd rather do fewer things exceptionally well than everything adequately.", icon: Sparkles },
  { title: "Curiosity", description: "Channels and platforms change constantly. We stay ahead of the shift, not behind it.", icon: Compass },
];

const timeline = [
  { year: "2023", title: "Gentecx is founded", description: "Started in Dhaka with a small team and a simple belief: marketing should be measurable." },
  { year: "2024", title: "Full-service expansion", description: "Grew into paid media, SEO, content, design and web development under one roof." },
  { year: "2025", title: "113+ clients served", description: "Crossed 470+ completed projects across e-commerce, SaaS, healthcare and more." },
  { year: "2026", title: "Building for what's next", description: "Investing in the client platform you're using right now." },
];

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">About Gentecx</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Growth is a craft. We treat it like one.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--muted)]">
          Gentecx is a digital marketing agency built on the idea that strategy, creative and technology work
          better together than in separate silos.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-3 gap-8 border-y border-[var(--border)] py-10 text-center">
          <StatCounter value="2023" label="Founded" />
          <StatCounter value="113+" label="Happy clients" />
          <StatCounter value="470+" label="Projects completed" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="Our story" title="From a small team to a full-service partner" />
            <p className="mt-6 text-[var(--muted)]">
              Gentecx started in 2023 with a straightforward mission: help businesses grow using digital channels
              without the guesswork. What began as a small team running paid campaigns has grown into a full-service
              agency spanning strategy, paid media, SEO, content, brand design and web development.
            </p>
          </div>
          <div className="space-y-8">
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--fg)]">Mission</h3>
              <p className="mt-2 text-[var(--muted)]">
                To give businesses of every size access to the same caliber of strategy and execution as the
                world's best-marketed brands.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--fg)]">Vision</h3>
              <p className="mt-2 text-[var(--muted)]">
                To be the digital growth partner businesses trust with their most important channel decisions.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <SectionHeading eyebrow="What we believe" title="Our core values" />
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((v) => (
              <div key={v.title}>
                <v.icon className="mb-3 size-6 text-[var(--color-magenta)]" />
                <h3 className="font-display text-base font-semibold text-[var(--fg)]">{v.title}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-6 py-20 lg:px-8">
        <SectionHeading eyebrow="Timeline" title="Our journey so far" align="center" className="mx-auto" />
        <div className="mt-12 space-y-10">
          {timeline.map((item) => (
            <div key={item.year} className="flex gap-6">
              <div className="w-16 shrink-0 font-display text-lg font-bold text-[var(--color-magenta)]">{item.year}</div>
              <div className="border-l border-[var(--border)] pl-6">
                <h3 className="font-display text-base font-semibold text-[var(--fg)]">{item.title}</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">{item.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <CtaSection />
    </>
  );
}
