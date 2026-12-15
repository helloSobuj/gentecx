"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { formatMonth } from "@/lib/utils";
import { createReport, updateReport, deleteReport } from "./actions";

type Metric = { label: string; value: string; unit: string; category: string };

export type ReportRow = {
  id: string;
  business_id: string;
  project_id: string | null;
  report_month: string;
  campaign_summary: string | null;
  work_completed: string | null;
  tasks_completed: string[] | null;
  next_month_plan: string | null;
  created_at: string;
  businesses?: { business_name: string } | null;
  projects?: { title: string } | null;
  report_metrics?: {
    metric_label: string;
    metric_value: number | null;
    unit: string | null;
    category: string | null;
    display_order: number;
  }[];
};

type Option = { id: string; name: string };

const DEFAULT_METRICS: Metric[] = [
  { label: "Reach", value: "", unit: "", category: "performance" },
  { label: "Engagement rate", value: "", unit: "%", category: "performance" },
  { label: "Leads", value: "", unit: "", category: "performance" },
];

function currentMonth() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export function ReportsAdminClient({
  reports,
  businesses,
  projects,
}: {
  reports: ReportRow[];
  businesses: Option[];
  projects: (Option & { businessId: string })[];
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ReportRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ReportRow | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [businessId, setBusinessId] = React.useState("");
  const [metrics, setMetrics] = React.useState<Metric[]>(DEFAULT_METRICS);

  function openCreate() {
    if (businesses.length === 0) {
      toast.error("Add a client first — reports belong to a client business.");
      return;
    }
    setEditing(null);
    setBusinessId("");
    setMetrics(DEFAULT_METRICS);
    setDialogOpen(true);
  }

  function openEdit(row: ReportRow) {
    setEditing(row);
    setBusinessId(row.business_id);
    const existing = [...(row.report_metrics ?? [])]
      .sort((a, b) => a.display_order - b.display_order)
      .map((m) => ({
        label: m.metric_label,
        value: m.metric_value === null ? "" : String(m.metric_value),
        unit: m.unit ?? "",
        category: m.category ?? "performance",
      }));
    setMetrics(existing.length ? existing : DEFAULT_METRICS);
    setDialogOpen(true);
  }

  function updateMetric(i: number, patch: Partial<Metric>) {
    setMetrics((prev) => prev.map((m, idx) => (idx === i ? { ...m, ...patch } : m)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    formData.set("metrics", JSON.stringify(metrics));
    try {
      const result = editing ? await updateReport(editing.id, formData) : await createReport(formData);
      if (result.success) {
        toast.success(editing ? "Report updated." : "Report published — the client has been notified.");
        setDialogOpen(false);
      } else {
        toast.error(result.error ?? "Something went wrong.");
      }
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteReport(deleteTarget.id);
    if (result.success) toast.success("Report deleted.");
    else toast.error(result.error ?? "Couldn't delete report.");
  }

  const clientProjects = projects.filter((p) => p.businessId === businessId);

  const columns: AdminColumn<ReportRow>[] = [
    { header: "Month", cell: (row) => <span className="font-medium text-[var(--fg)]">{formatMonth(row.report_month)}</span> },
    { header: "Client", cell: (row) => row.businesses?.business_name ?? "—" },
    { header: "Project", cell: (row) => row.projects?.title ?? "—" },
    { header: "Metrics", cell: (row) => String(row.report_metrics?.length ?? 0) },
    {
      header: "Summary",
      cell: (row) => <span className="line-clamp-2 max-w-xs text-[var(--muted)]">{row.campaign_summary ?? "—"}</span>,
    },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Work Reports"
        description="Publish monthly performance reports to your clients."
        actionLabel="New report"
        onAction={openCreate}
      />
      <AdminTable
        columns={columns}
        rows={reports}
        onEdit={openEdit}
        onDelete={setDeleteTarget}
        emptyTitle="No reports yet"
        emptyDescription="Click “New report” to publish the first monthly report."
      />

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editing ? "Edit report" : "New report"}
        className="max-w-2xl"
      >
        <form key={editing?.id ?? "new"} onSubmit={handleSubmit} className="max-h-[72vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="businessId">Client</Label>
              <Select
                id="businessId"
                name="businessId"
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                required
              >
                <option value="" disabled>
                  Select a client
                </option>
                {businesses.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="month">Report month</Label>
              <Input
                id="month"
                name="month"
                type="month"
                defaultValue={editing ? editing.report_month.slice(0, 7) : currentMonth()}
                required
              />
            </div>
          </div>
          <div>
            <Label htmlFor="projectId">Project (optional)</Label>
            <Select id="projectId" name="projectId" defaultValue={editing?.project_id ?? ""} key={businessId}>
              <option value="">— Whole account —</option>
              {clientProjects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </Select>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <Label>Performance metrics</Label>
              <button
                type="button"
                onClick={() => setMetrics((m) => [...m, { label: "", value: "", unit: "", category: "performance" }])}
                className="flex items-center gap-1 text-xs font-medium text-[var(--color-magenta)]"
              >
                <Plus className="size-3.5" /> Add metric
              </button>
            </div>
            <div className="mt-2 space-y-2">
              {metrics.map((m, i) => (
                <div key={i} className="grid grid-cols-[1fr_90px_60px_32px] gap-2">
                  <Input
                    aria-label="Metric name"
                    placeholder="e.g. Website visits"
                    value={m.label}
                    onChange={(e) => updateMetric(i, { label: e.target.value })}
                  />
                  <Input
                    aria-label="Value"
                    type="number"
                    step="any"
                    placeholder="Value"
                    value={m.value}
                    onChange={(e) => updateMetric(i, { value: e.target.value })}
                  />
                  <Input
                    aria-label="Unit"
                    placeholder="%"
                    value={m.unit}
                    onChange={(e) => updateMetric(i, { unit: e.target.value })}
                  />
                  <button
                    type="button"
                    aria-label="Remove metric"
                    onClick={() => setMetrics((prev) => prev.filter((_, idx) => idx !== i))}
                    className="flex items-center justify-center rounded-lg text-[var(--muted)] hover:bg-[var(--border)]/50 hover:text-red-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
            <p className="mt-1 text-xs text-[var(--muted)]">Rows with an empty name or value are skipped.</p>
          </div>

          <div>
            <Label htmlFor="campaignSummary">Campaign summary</Label>
            <Textarea id="campaignSummary" name="campaignSummary" rows={3} defaultValue={editing?.campaign_summary ?? ""} />
          </div>
          <div>
            <Label htmlFor="workCompleted">Work completed</Label>
            <Textarea id="workCompleted" name="workCompleted" rows={3} defaultValue={editing?.work_completed ?? ""} />
          </div>
          <div>
            <Label htmlFor="tasks">Tasks completed (one per line)</Label>
            <Textarea id="tasks" name="tasks" rows={3} defaultValue={(editing?.tasks_completed ?? []).join("\n")} />
          </div>
          <div>
            <Label htmlFor="nextMonthPlan">Next month&apos;s plan</Label>
            <Textarea id="nextMonthPlan" name="nextMonthPlan" rows={3} defaultValue={editing?.next_month_plan ?? ""} />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Publish report"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemLabel={deleteTarget ? `${formatMonth(deleteTarget.report_month)} report` : ""}
      />
    </div>
  );
}
