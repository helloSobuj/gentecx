import Link from "next/link";
import { ArrowUpRight, CreditCard, FolderKanban, Layers, Package as PackageIcon } from "lucide-react";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import {
  getMyClientPackage,
  getMyClientServices,
  getMyInvoices,
  getMyProjects,
  getMyReports,
} from "@/lib/data/dashboard";
import { Card, Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatMonth } from "@/lib/utils";

export default async function DashboardOverviewPage() {
  const ctx = await requireClientBusiness();
  const business = ctx.business;

  const [services, clientPackage, projects, invoices, reports] = await Promise.all([
    getMyClientServices(business.id),
    getMyClientPackage(business.id),
    getMyProjects(business.id),
    getMyInvoices(business.id),
    getMyReports(business.id),
  ]);

  const activeServices = services.filter((s) => s.status === "active");
  const activeProjects = projects.filter((p) => p.status !== "completed");
  const outstanding = invoices
    .filter((i) => i.status === "pending" || i.status === "overdue")
    .reduce((sum, i) => sum + i.total, 0);
  const latestReport = reports[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--fg)]">
            Welcome, {ctx.profile?.full_name?.split(" ")[0] ?? "there"}
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{business.business_name}</p>
        </div>
        <div className="flex gap-3">
          <Button href="/dashboard/messages" variant="outline" size="sm">
            Contact support
          </Button>
          <Button href="/dashboard/package" size="sm">
            View my package
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={PackageIcon}
          label="Current package"
          value={clientPackage?.packages?.name ?? "No package yet"}
          href="/dashboard/package"
        />
        <StatCard icon={Layers} label="Active services" value={String(activeServices.length)} href="/dashboard/services" />
        <StatCard icon={FolderKanban} label="Active projects" value={String(activeProjects.length)} href="/dashboard/projects" />
        <StatCard
          icon={CreditCard}
          label="Outstanding balance"
          value={formatCurrency(outstanding)}
          href="/dashboard/payments"
          tone={outstanding > 0 ? "danger" : undefined}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--fg)]">Active projects</h2>
            <Link href="/dashboard/projects" className="text-sm text-[var(--color-magenta)]">
              View all
            </Link>
          </div>
          <div className="mt-4 space-y-3">
            {activeProjects.length === 0 && <p className="text-sm text-[var(--muted)]">No active projects yet.</p>}
            {activeProjects.slice(0, 4).map((project) => (
              <Link
                key={project.id}
                href={`/dashboard/projects/${project.id}`}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] px-4 py-3 hover:border-[var(--color-magenta)]"
              >
                <div>
                  <p className="text-sm font-medium text-[var(--fg)]">{project.title}</p>
                  <p className="text-xs text-[var(--muted)]">{project.progress}% complete</p>
                </div>
                <Badge status={project.status}>{project.status.replace("_", " ")}</Badge>
              </Link>
            ))}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--fg)]">Latest report</h2>
            <Link href="/dashboard/reports" className="text-sm text-[var(--color-magenta)]">
              View all
            </Link>
          </div>
          {latestReport ? (
            <div className="mt-4">
              <p className="text-sm font-medium text-[var(--fg)]">{formatMonth(latestReport.report_month)}</p>
              <p className="mt-1 line-clamp-3 text-sm text-[var(--muted)]">{latestReport.campaign_summary}</p>
              <Button href={`/dashboard/reports/${latestReport.id}`} variant="ghost" size="sm" className="mt-3 px-0 text-[var(--color-magenta)]">
                Read full report <ArrowUpRight className="size-4" />
              </Button>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[var(--muted)]">No reports published yet. Check back after your first month.</p>
          )}
        </Card>
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  href,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  href: string;
  tone?: "danger";
}) {
  return (
    <Link href={href}>
      <Card className="transition-colors hover:border-[var(--color-magenta)]">
        <Icon className="mb-3 size-5 text-[var(--color-magenta)]" />
        <p className="text-xs text-[var(--muted)]">{label}</p>
        <p className={`mt-1 font-display text-lg font-bold ${tone === "danger" ? "text-red-600" : "text-[var(--fg)]"}`}>
          {value}
        </p>
      </Card>
    </Link>
  );
}
