import { Briefcase, DollarSign, FolderKanban, LifeBuoy, Target, Users } from "lucide-react";
import { getAdminOverviewStats } from "@/lib/data/admin";
import { Card } from "@/components/ui/primitives";
import { formatCurrency } from "@/lib/utils";
import { RevenueChart } from "@/components/admin/revenue-chart";

export default async function AdminOverviewPage() {
  const stats = await getAdminOverviewStats();

  const monthly = new Map<string, number>();
  for (const inv of stats.invoices) {
    if (inv.status !== "paid") continue;
    const month = new Intl.DateTimeFormat("en-US", { month: "short" }).format(new Date(inv.created_at));
    monthly.set(month, (monthly.get(month) ?? 0) + Number(inv.total));
  }
  const chartData = Array.from(monthly.entries()).map(([month, revenue]) => ({ month, revenue }));

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Overview</h1>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total clients" value={String(stats.totalClients)} />
        <StatCard icon={Users} label="Active clients" value={String(stats.activeClients)} />
        <StatCard icon={Target} label="New leads" value={String(stats.newLeads)} />
        <StatCard icon={FolderKanban} label="Active projects" value={String(stats.activeProjects)} />
        <StatCard icon={DollarSign} label="Revenue (paid invoices)" value={formatCurrency(stats.monthlyRevenue)} />
        <StatCard icon={DollarSign} label="Pending payments" value={String(stats.pendingPayments)} tone="warning" />
        <StatCard icon={LifeBuoy} label="Open tickets" value={String(stats.openTickets)} />
        <StatCard icon={Briefcase} label="New applications" value={String(stats.newApplications)} />
      </div>

      <Card>
        <h2 className="font-display text-lg font-semibold text-[var(--fg)]">Revenue</h2>
        <p className="text-sm text-[var(--muted)]">Paid invoices by month</p>
        <div className="mt-4">
          {chartData.length === 0 ? (
            <p className="py-12 text-center text-sm text-[var(--muted)]">No paid invoices yet.</p>
          ) : (
            <RevenueChart data={chartData} />
          )}
        </div>
      </Card>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ElementType;
  label: string;
  value: string;
  tone?: "warning";
}) {
  return (
    <Card>
      <Icon className="mb-3 size-5 text-[var(--color-magenta)]" />
      <p className="text-xs text-[var(--muted)]">{label}</p>
      <p className={`mt-1 font-display text-xl font-bold ${tone === "warning" ? "text-amber-600" : "text-[var(--fg)]"}`}>{value}</p>
    </Card>
  );
}
