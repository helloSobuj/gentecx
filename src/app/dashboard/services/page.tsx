import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyClientServices } from "@/lib/data/dashboard";
import { Card, Badge, EmptyState } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function MyServicesPage() {
  const ctx = await requireClientBusiness();
  const clientServices = await getMyClientServices(ctx.business.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">My Services</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Everything Gentecx is actively delivering for your business.</p>

      <div className="mt-6 space-y-4">
        {clientServices.length === 0 ? (
          <EmptyState title="No services assigned yet" description="Once your account manager assigns services, they'll appear here." />
        ) : (
          clientServices.map((cs) => (
            <Card key={cs.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[var(--fg)]">{cs.services?.name}</h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">{cs.services?.description}</p>
                </div>
                <Badge status={cs.status}>{cs.status}</Badge>
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-4">
                <div>
                  <p className="text-xs text-[var(--muted)]">Start date</p>
                  <p className="text-sm text-[var(--fg)]">{formatDate(cs.start_date)}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--muted)]">Assigned to</p>
                  <p className="text-sm text-[var(--fg)]">{cs.team_members?.full_name ?? "Unassigned"}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--muted)]">Monthly fee</p>
                  <p className="text-sm text-[var(--fg)]">{formatCurrency(cs.monthly_fee)}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--muted)]">Progress</p>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
                    <div className="h-full brand-gradient" style={{ width: `${cs.progress}%` }} />
                  </div>
                </div>
              </div>

              {cs.deliverables?.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {cs.deliverables.map((d) => (
                    <span key={d} className="rounded-full bg-[var(--border)]/50 px-2.5 py-1 text-xs text-[var(--fg)]">
                      {d}
                    </span>
                  ))}
                </div>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
