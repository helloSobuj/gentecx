import { Check } from "lucide-react";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyClientPackage } from "@/lib/data/dashboard";
import { getActivePackages } from "@/lib/data/public";
import { Card, Badge, EmptyState } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { PackagePicker } from "./package-picker";

export default async function PackagePage() {
  const ctx = await requireClientBusiness();
  const [clientPackage, allPackages] = await Promise.all([
    getMyClientPackage(ctx.business.id),
    getActivePackages(),
  ]);

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">My Package</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Your current plan and what's included.</p>

      <div className="mt-6">
        {!clientPackage ? (
          <EmptyState title="No package assigned yet" description="Your account manager will assign a package shortly." />
        ) : (
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-[var(--fg)]">{clientPackage.packages?.name}</h2>
                <p className="mt-1 text-sm text-[var(--muted)]">{clientPackage.packages?.description}</p>
              </div>
              <Badge status={clientPackage.status === "active" ? "active" : "pending"}>
                {clientPackage.status.replace("_", " ")}
              </Badge>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div>
                <p className="text-xs text-[var(--muted)]">Monthly price</p>
                <p className="font-display text-lg font-bold text-[var(--fg)]">${clientPackage.packages?.monthly_price}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Start date</p>
                <p className="text-sm text-[var(--fg)]">{formatDate(clientPackage.start_date)}</p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">Renewal date</p>
                <p className="text-sm text-[var(--fg)]">{formatDate(clientPackage.renewal_date)}</p>
              </div>
            </div>

            {clientPackage.packages?.deliverables && clientPackage.packages.deliverables.length > 0 && (
              <div className="mt-6">
                <p className="mb-2 text-sm font-medium text-[var(--fg)]">Included deliverables</p>
                <ul className="space-y-2">
                  {clientPackage.packages.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-[var(--muted)]">
                      <Check className="mt-0.5 size-4 shrink-0 text-[var(--color-magenta)]" /> {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-8 border-t border-[var(--border)] pt-6">
              <p className="mb-3 text-sm font-medium text-[var(--fg)]">Want to change your package?</p>
              <PackagePicker clientPackageId={clientPackage.id} currentPackageId={clientPackage.package_id} packages={allPackages} />
              {clientPackage.requested_package_id && (
                <p className="mt-3 text-xs text-[var(--muted)]">
                  A change request is pending review by your account manager.
                </p>
              )}
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
