import { ArrowRight, Lightbulb, LineChart, Rocket, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HeroVisual } from "@/components/public/hero-visual";
import { StatCounter } from "@/components/public/stat-counter";
import { SectionHeading } from "@/components/public/section-heading";
import { ServiceListItem } from "@/components/public/service-package-cards";
import { CaseStudyCard } from "@/components/public/content-cards";
import { TeamMemberCard } from "@/components/public/team-testimonial-cards";
import { TestimonialBlock } from "@/components/public/team-testimonial-cards";
import { BlogPostCard } from "@/components/public/content-cards";
import { CtaSection } from "@/components/public/cta-section";
import {
  getActiveServices,
  getFeaturedTeam,
  getFeaturedTestimonials,
  getPublishedBlogPosts,
  getPublishedCaseStudies,
} from "@/lib/data/public";

const process = [
  { title: "Discover", description: "We study your business, market and audience before recommending a single tactic.", icon: Lightbulb },
  { title: "Strategize", description: "A channel plan built around one growth goal, with clear success metrics.", icon: LineChart },
  { title: "Execute", description: "Campaigns, content and product go live with weekly optimization cycles.", icon: Rocket },
  { title: "Scale", description: "We double down on what compounds and report results in plain numbers.", icon: Users },
];

const industries = [
  "E-commerce & Retail",
  "SaaS & Technology",
  "Healthcare",
  "Real Estate",
  "Hospitality & Travel",
  "Finance & Fintech",
  "Education",
  "Manufacturing",
];

export default async function HomePage() {
  const [services, testimonials, caseStudies, team, posts] = await Promise.all([
    getActiveServices(),
    getFeaturedTestimonials(3),
    getPublishedCaseStudies(3),
    getFeaturedTeam(4),
    getPublishedBlogPosts(3),
  ]);

  return (
    <>
      {/* Hero ------------------------------------------------------------ */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 pb-20 pt-16 lg:grid-cols-2 lg:items-center lg:px-8 lg:pt-24">
        <div>
          <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight text-[var(--fg)] sm:text-5xl lg:text-6xl">
            Transforming brands into digital growth stories.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-[var(--muted)]">
            Gentecx helps businesses grow through strategic digital marketing, creative branding, technology and
            performance-driven solutions — since 2023.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="/contact" size="lg">
              Start Your Project
            </Button>
            <Button href="/services" variant="outline" size="lg">
              Explore Our Services
            </Button>
          </div>

          <div className="mt-14 flex gap-10 border-t border-[var(--border)] pt-8">
            <StatCounter value="113+" label="Happy clients" />
            <StatCounter value="470+" label="Projects completed" />
            <StatCounter value="2023" label="Founded" />
          </div>
        </div>

        <HeroVisual />
      </section>

      {/* About preview ---------------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-2">
          <SectionHeading
            eyebrow="About Gentecx"
            title="A partner that treats your growth like our own."
            description="Founded in 2023, Gentecx has grown into a full-service digital marketing partner for businesses across Bangladesh and beyond — combining strategy, creative and technology under one roof."
          />
          <div className="space-y-6 text-[var(--muted)]">
            <p>
              We don't believe in one-size-fits-all retainers. Every engagement starts with a strategy built around
              your specific growth goal, then gets executed by specialists in paid media, SEO, content, design and
              engineering.
            </p>
            <Button href="/about" variant="ghost" className="px-0 text-[var(--color-magenta)]">
              Learn about our story <ArrowRight className="size-4" />
            </Button>
          </div>
        </div>
      </section>

      {/* Services ---------------------------------------------------------- */}
      <section className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <SectionHeading
            eyebrow="What we do"
            title="Full-funnel digital marketing, under one roof."
            description="From strategy to execution — every service is built to compound with the others."
            className="mb-4"
          />
          <div className="mt-8 grid gap-x-12 lg:grid-cols-2">
            {services.slice(0, 8).map((service) => (
              <ServiceListItem key={service.id} service={service} />
            ))}
          </div>
          <div className="mt-10">
            <Button href="/services" variant="outline">
              View all services
            </Button>
          </div>
        </div>
      </section>

      {/* Process ------------------------------------------------------------ */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
        <SectionHeading eyebrow="How we work" title="A process built for compounding growth." />
        <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {process.map((step, i) => (
            <div key={step.title} className="relative border-l-2 border-[var(--border)] pl-5">
              <span className="absolute -left-[9px] top-0 flex size-4 items-center justify-center rounded-full brand-gradient text-[10px] font-bold text-white">
                {i + 1}
              </span>
              <step.icon className="mb-3 size-5 text-[var(--color-magenta)]" />
              <h3 className="font-display text-base font-semibold text-[var(--fg)]">{step.title}</h3>
              <p className="mt-1 text-sm text-[var(--muted)]">{step.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Case studies ------------------------------------------------------ */}
      {caseStudies.length > 0 && (
        <section className="border-t border-[var(--border)]">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Results" title="Featured case studies" />
              <Button href="/case-studies" variant="ghost" className="text-[var(--color-magenta)]">
                View all <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              {caseStudies.map((study) => (
                <CaseStudyCard key={study.id} study={study} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Industries ---------------------------------------------------------- */}
      <section className="bg-[var(--color-ink)]">
        <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <SectionHeading title="Industries we serve" align="center" className="mx-auto" />
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {industries.map((industry) => (
              <span
                key={industry}
                className="rounded-full border border-white/15 px-4 py-2 text-sm text-white/80"
              >
                {industry}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials ------------------------------------------------------- */}
      {testimonials.length > 0 && (
        <section className="mx-auto max-w-3xl px-6 py-20 lg:px-8">
          <SectionHeading eyebrow="Client voices" title="What clients say about working with us" align="center" className="mx-auto" />
          <div className="mt-10">
            {testimonials.map((t) => (
              <TestimonialBlock key={t.id} testimonial={t} />
            ))}
          </div>
        </section>
      )}

      {/* Team preview --------------------------------------------------------- */}
      {team.length > 0 && (
        <section className="border-t border-[var(--border)] bg-[var(--surface)]">
          <div className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <SectionHeading eyebrow="Our people" title="Meet the team behind the results" />
              <Button href="/team" variant="ghost" className="text-[var(--color-magenta)]">
                Meet everyone <ArrowRight className="size-4" />
              </Button>
            </div>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {team.map((member) => (
                <TeamMemberCard key={member.id} member={member} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Blog preview ----------------------------------------------------------- */}
      {posts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 py-20 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeading eyebrow="From the blog" title="Ideas on growth, strategy and craft" />
            <Button href="/blog" variant="ghost" className="text-[var(--color-magenta)]">
              Read the blog <ArrowRight className="size-4" />
            </Button>
          </div>
          <div className="mt-10 grid gap-8 lg:grid-cols-3">
            {posts.map((post) => (
              <BlogPostCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      <CtaSection />
    </>
  );
}
