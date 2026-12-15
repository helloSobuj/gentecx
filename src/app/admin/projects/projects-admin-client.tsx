"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { createProject, updateProject, deleteProject } from "./actions";

export type ProjectRow = {
  id: string;
  business_id: string;
  service_id: string | null;
  title: string;
  description: string | null;
  status: string;
  start_date: string | null;
  deadline: string | null;
  budget: number | null;
  progress: number;
  created_at: string;
  businesses?: { business_name: string } | null;
  services?: { name: string } | null;
};

type Option = { id: string; name: string };

const STATUSES = ["planning", "in_progress", "review", "completed", "on_hold"];

export function ProjectsAdminClient({
  projects,
  businesses,
  services,
}: {
  projects: ProjectRow[];
  businesses: Option[];
  services: Option[];
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<ProjectRow | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<ProjectRow | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [filter, setFilter] = React.useState("all");

  const rows = filter === "all" ? projects : projects.filter((p) => p.status === filter);

  function openCreate() {
    if (businesses.length === 0) {
      toast.error("Add a client first — projects belong to a client business.");
      return;
    }
    setEditing(null);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    try {
      const result = editing ? await updateProject(editing.id, formData) : await createProject(formData);
      if (result.success) {
        toast.success(editing ? "Project updated." : "Project created — the client has been notified.");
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
    const result = await deleteProject(deleteTarget.id);
    if (result.success) toast.success("Project deleted.");
    else toast.error(result.error ?? "Couldn't delete project.");
  }

  const columns: AdminColumn<ProjectRow>[] = [
    { header: "Project", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.title}</span> },
    { header: "Client", cell: (row) => row.businesses?.business_name ?? "—" },
    { header: "Service", cell: (row) => row.services?.name ?? "—" },
    {
      header: "Progress",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="h-1.5 w-20 overflow-hidden rounded-full bg-[var(--border)]">
            <div className="h-full brand-gradient" style={{ width: `${row.progress}%` }} />
          </div>
          <span className="text-xs text-[var(--muted)]">{row.progress}%</span>
        </div>
      ),
    },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status.replace(/_/g, " ")}</Badge> },
    { header: "Deadline", cell: (row) => formatDate(row.deadline) },
  ];

  return (
    <div>
      <AdminPageHeader
        title="Projects"
        description="Create projects for clients and keep their progress up to date."
        actionLabel="Add project"
        onAction={openCreate}
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {["all", ...STATUSES].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setFilter(s)}
            className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors ${
              filter === s
                ? "border-[var(--color-magenta)] bg-[var(--color-soft-pink)] text-[var(--color-magenta-dark)]"
                : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--fg)]"
            }`}
          >
            {s.replace(/_/g, " ")}
          </button>
        ))}
      </div>

      <AdminTable
        columns={columns}
        rows={rows}
        onEdit={(row) => {
          setEditing(row);
          setDialogOpen(true);
        }}
        onDelete={setDeleteTarget}
        emptyTitle="No projects yet"
        emptyDescription="Click “Add project” to create the first one for a client."
      />

      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={editing ? "Edit project" : "Add project"}
        className="max-w-lg"
      >
        <form key={editing?.id ?? "new"} onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <Label htmlFor="businessId">Client</Label>
            <Select id="businessId" name="businessId" defaultValue={editing?.business_id ?? ""} required>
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
            <Label htmlFor="title">Project title</Label>
            <Input id="title" name="title" defaultValue={editing?.title ?? ""} required />
          </div>
          <div>
            <Label htmlFor="serviceId">Service</Label>
            <Select id="serviceId" name="serviceId" defaultValue={editing?.service_id ?? ""}>
              <option value="">— None —</option>
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" rows={3} defaultValue={editing?.description ?? ""} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={editing?.status ?? "planning"}>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="progress">Progress (%)</Label>
              <Input id="progress" name="progress" type="number" min={0} max={100} defaultValue={editing?.progress ?? 0} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="startDate">Start date</Label>
              <Input id="startDate" name="startDate" type="date" defaultValue={editing?.start_date ?? ""} />
            </div>
            <div>
              <Label htmlFor="deadline">Deadline</Label>
              <Input id="deadline" name="deadline" type="date" defaultValue={editing?.deadline ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="budget">Budget</Label>
            <Input id="budget" name="budget" type="number" min={0} step="0.01" defaultValue={editing?.budget ?? ""} />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Create project"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        itemLabel={deleteTarget?.title ?? ""}
      />
    </div>
  );
}
