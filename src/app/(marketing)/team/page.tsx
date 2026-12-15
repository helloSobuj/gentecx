import type { Metadata } from "next";
import { getFeaturedTeam } from "@/lib/data/public";
import { TeamMemberCard } from "@/components/public/team-testimonial-cards";
import { CtaSection } from "@/components/public/cta-section";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Team",
  description: "Meet the strategists, media buyers, designers and engineers behind Gentecx.",
};

export default async function TeamPage() {
  const team = await getFeaturedTeam();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Our team</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          The people behind every campaign.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--muted)]">
          Specialists in strategy, paid media, SEO, content, design and engineering — working as one team on your
          account.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {team.length === 0 ? (
          <EmptyState title="Team profiles coming soon" description="Add team members from the admin dashboard to display them here." />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {team.map((member) => (
              <TeamMemberCard key={member.id} member={member} />
            ))}
          </div>
        )}
      </section>

      <CtaSection title="Want to work with our team?" description="We're always looking for people who care about craft. Check our open roles." />
    </>
  );
}
