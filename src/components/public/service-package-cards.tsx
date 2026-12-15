import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import * as Icons from "lucide-react";
import type { Service, Package } from "@/types/database";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ServiceListItem({ service }: { service: Service }) {
  const Icon = (service.icon && (Icons as unknown as Record<string, Icons.LucideIcon>)[service.icon]) || Icons.Sparkles;

  return (
    <Link
      href={`/services/${service.slug}`}
      className="group flex items-start justify-between gap-6 border-b border-[var(--border)] py-6 first:pt-0 last:border-b-0"
    >
      <div className="flex gap-4">
        <div className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-soft-pink)] text-[var(--color-magenta-dark)]">
          <Icon className="size-5" />
        </div>
        <div>
          <h3 className="font-display text-lg font-semibold text-[var(--fg)] group-hover:text-[var(--color-magenta)]">
            {service.name}
          </h3>
          {service.description && (
            <p className="mt-1 max-w-xl text-sm text-[var(--muted)]">{service.description}</p>
          )}
        </div>
      </div>
      <ArrowUpRight className="mt-2 size-5 shrink-0 text-[var(--muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-magenta)]" />
    </Link>
  );
}

export function PackageCard({ pkg }: { pkg: Package }) {
  return (
    <div
      className={cn(
        "flex flex-col rounded-[var(--radius-card)] border p-8",
        pkg.featured
          ? "border-[var(--color-magenta)] bg-[var(--surface)] shadow-lg shadow-[var(--color-magenta)]/10"
          : "border-[var(--border)] bg-[var(--surface)]"
      )}
    >
      {pkg.featured && (
        <span className="mb-4 inline-flex w-fit items-center rounded-full brand-gradient px-3 py-1 text-xs font-semibold text-white">
          Most popular
        </span>
      )}
      <h3 className="font-display text-xl font-bold text-[var(--fg)]">{pkg.name}</h3>
      {pkg.description && <p className="mt-2 text-sm text-[var(--muted)]">{pkg.description}</p>}

      <div className="mt-6 flex items-baseline gap-1">
        <span className="font-display text-4xl font-bold text-[var(--fg)]">${pkg.monthly_price}</span>
        <span className="text-sm text-[var(--muted)]">/month</span>
      </div>
      {pkg.setup_fee > 0 && <p className="mt-1 text-xs text-[var(--muted)]">+ ${pkg.setup_fee} one-time setup</p>}

      <ul className="mt-6 flex-1 space-y-3">
        {pkg.deliverables.map((item) => (
          <li key={item} className="flex items-start gap-2 text-sm text-[var(--fg)]">
            <Check className="mt-0.5 size-4 shrink-0 text-[var(--color-magenta)]" />
            {item}
          </li>
        ))}
      </ul>

      <Button href={`/contact?package=${pkg.slug}`} variant={pkg.featured ? "primary" : "outline"} className="mt-8">
        Get started
      </Button>
    </div>
  );
}
