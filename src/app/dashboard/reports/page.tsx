import Link from "next/link";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyReports } from "@/lib/data/dashboard";
import { Card, EmptyState } from "@/components/ui/primitives";
import { formatMonth } from "@/lib/utils";

export default async function ReportsPage() {
  const ctx = await requireClientBusiness();
  const reports = await getMyReports(ctx.business.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Work Reports</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Monthly performance summaries from your Gentecx team.</p>

      <div className="mt-6 space-y-4">
        {reports.length === 0 ? (
          <EmptyState title="No reports yet" description="Your first monthly report will appear here once published." />
        ) : (
          reports.map((report) => (
            <Link key={report.id} href={`/dashboard/reports/${report.id}`}>
              <Card className="transition-colors hover:border-[var(--color-magenta)]">
                <p className="font-display text-lg font-semibold text-[var(--fg)]">{formatMonth(report.report_month)}</p>
                {report.campaign_summary && (
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--muted)]">{report.campaign_summary}</p>
                )}
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
