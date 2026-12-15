import type { Metadata } from "next";
import { getActivePackages } from "@/lib/data/public";
import { PackageCard } from "@/components/public/service-package-cards";
import { CtaSection } from "@/components/public/cta-section";
import { EmptyState } from "@/components/ui/primitives";

export const metadata: Metadata = {
  title: "Packages & Pricing",
  description: "Transparent monthly packages for businesses ready to grow with Gentecx.",
};

export default async function PackagesPage() {
  const packages = await getActivePackages();

  return (
    <>
      <section className="mx-auto max-w-4xl px-6 pb-8 pt-16 text-center lg:px-8 lg:pt-24">
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Packages</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Straightforward pricing, real deliverables.
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-[var(--muted)]">
          Every package can be tailored once we understand your goals — these are a starting point, not a ceiling.
        </p>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        {packages.length === 0 ? (
          <EmptyState title="Packages coming soon" description="Add packages from the admin dashboard to display them here." />
        ) : (
          <div className="grid gap-8 lg:grid-cols-3">
            {packages.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>

      <CtaSection title="Not sure which package fits?" description="Tell us about your goals and we'll recommend the right starting point." />
    </>
  );
}
