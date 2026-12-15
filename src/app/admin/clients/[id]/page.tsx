import { notFound } from "next/navigation";
import { getBusinessDetail, getAllPackagesAdmin, getAllServicesAdmin } from "@/lib/data/admin";
import { Card, Badge, Avatar } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";
import { ClientActions } from "./client-actions";

export default async function ClientDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [detail, packages, services] = await Promise.all([
    getBusinessDetail(id),
    getAllPackagesAdmin(),
    getAllServicesAdmin(),
  ]);

  const { business, clientPackage, services: clientServices, projects, invoices, tickets } = detail;
  if (!business) notFound();

  const owner = (business as unknown as { profiles?: { full_name: string; phone: string | null } }).profiles;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={business.business_name} src={business.logo_url} size={56} />
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--fg)]">{business.business_name}</h1>
            <p className="text-sm text-[var(--muted)]">
              {owner?.full_name} {business.email && `· ${business.email}`}
            </p>
          </div>
        </div>
        <Badge status={business.status}>{business.status}</Badge>
      </div>

      <ClientActions businessId={business.id} status={business.status} packages={packages} services={services} />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Business info</h2>
          <dl className="mt-3 space-y-2 text-sm">
            <Row label="Category" value={business.category ?? "—"} />
            <Row label="Website" value={business.website ?? "—"} />
            <Row label="Phone" value={business.phone ?? "—"} />
            <Row label="Address" value={business.address ?? "—"} />
            <Row label="Joined" value={formatDate(business.created_at)} />
            <Row label="Onboarding" value={business.onboarding_completed ? "Completed" : `Step ${business.onboarding_step}`} />
          </dl>
        </Card>

        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Current package</h2>
          {clientPackage ? (
            <div className="mt-3 text-sm">
              <p className="font-medium text-[var(--fg)]">{clientPackage.packages?.name}</p>
              <p className="text-[var(--muted)]">{formatCurrency(clientPackage.packages?.monthly_price)}/mo</p>
              <p className="mt-1 text-xs text-[var(--muted)]">Since {formatDate(clientPackage.start_date)}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-[var(--muted)]">No package assigned.</p>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Services ({clientServices.length})</h2>
        <div className="mt-3 space-y-2">
          {clientServices.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No services assigned.</p>
          ) : (
            clientServices.map((cs) => (
              <div key={cs.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                <span className="text-[var(--fg)]">{cs.services?.name}</span>
                <Badge status={cs.status}>{cs.status}</Badge>
              </div>
            ))
          )}
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Projects ({projects.length})</h2>
        <div className="mt-3 space-y-2">
          {projects.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No projects yet.</p>
          ) : (
            projects.map((p) => (
              <div key={p.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                <span className="text-[var(--fg)]">{p.title}</span>
                <Badge status={p.status}>{p.status.replace("_", " ")}</Badge>
              </div>
            ))
          )}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Invoices ({invoices.length})</h2>
          <div className="mt-3 space-y-2">
            {invoices.slice(0, 5).map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                <span className="text-[var(--fg)]">{inv.invoice_number}</span>
                <span className="text-[var(--muted)]">{formatCurrency(inv.total)}</span>
                <Badge status={inv.status}>{inv.status}</Badge>
              </div>
            ))}
          </div>
        </Card>
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Support tickets ({tickets.length})</h2>
          <div className="mt-3 space-y-2">
            {tickets.slice(0, 5).map((t) => (
              <div key={t.id} className="flex items-center justify-between rounded-lg border border-[var(--border)] px-3 py-2 text-sm">
                <span className="text-[var(--fg)]">{t.subject}</span>
                <Badge status={t.status}>{t.status.replace(/_/g, " ")}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className="text-right text-[var(--fg)]">{value}</dd>
    </div>
  );
}
