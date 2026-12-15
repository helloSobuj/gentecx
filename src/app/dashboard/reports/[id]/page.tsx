import { notFound } from "next/navigation";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getReportById } from "@/lib/data/dashboard";
import { Card, EmptyState } from "@/components/ui/primitives";
import { formatMonth } from "@/lib/utils";
import { MetricsChart } from "./metrics-chart";

export default async function ReportDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireClientBusiness();
  const report = await getReportById(ctx.business.id, id);

  if (!report) notFound();

  const metrics = [...(report.report_metrics ?? [])].sort((a, b) => a.display_order - b.display_order);
  const tasks = Array.isArray(report.tasks_completed) ? report.tasks_completed.filter(Boolean) : [];

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--fg)]">{formatMonth(report.report_month)} report</h1>
      </div>

      {metrics.length > 0 && (
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Performance metrics</h2>
          <div className="mt-4">
            <MetricsChart metrics={metrics} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {metrics.map((m) => (
              <div key={m.id}>
                <p className="text-xs text-[var(--muted)]">{m.metric_label}</p>
                <p className="font-display text-lg font-bold text-[var(--fg)]">
                  {m.metric_value}
                  {m.unit}
                </p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {report.campaign_summary && (
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Campaign summary</h2>
          <p className="mt-2 text-sm whitespace-pre-line leading-relaxed text-[var(--muted)]">{report.campaign_summary}</p>
        </Card>
      )}

      {report.work_completed && (
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Work completed</h2>
          <p className="mt-2 text-sm whitespace-pre-line leading-relaxed text-[var(--muted)]">{report.work_completed}</p>
        </Card>
      )}

      {tasks.length > 0 && (
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Tasks completed</h2>
          <ul className="mt-3 space-y-2">
            {tasks.map((t, i) => (
              <li key={i} className="flex gap-2 text-sm text-[var(--muted)]">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[var(--color-magenta)]" />
                {String(t)}
              </li>
            ))}
          </ul>
        </Card>
      )}

      {report.next_month_plan && (
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Next month's plan</h2>
          <p className="mt-2 text-sm whitespace-pre-line leading-relaxed text-[var(--muted)]">{report.next_month_plan}</p>
        </Card>
      )}

      {metrics.length === 0 && !report.campaign_summary && !report.work_completed && tasks.length === 0 && (
        <EmptyState title="This report has no content yet" />
      )}
    </div>
  );
}
