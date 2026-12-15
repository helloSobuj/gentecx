"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea, FieldHint } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";
import { createCaseStudy, updateCaseStudy, deleteCaseStudy } from "./actions";
import type { CaseStudy } from "@/types/database";

export function CaseStudiesAdminClient({ caseStudies }: { caseStudies: CaseStudy[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<CaseStudy | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<CaseStudy | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [titleValue, setTitleValue] = React.useState("");

  function openCreate() {
    setEditing(null);
    setTitleValue("");
    setDialogOpen(true);
  }
  function openEdit(cs: CaseStudy) {
    setEditing(cs);
    setTitleValue(cs.project_title);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updateCaseStudy(editing.id, formData) : await createCaseStudy(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Case study updated." : "Case study created.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteCaseStudy(deleteTarget.id);
    if (result.success) toast.success("Case study deleted.");
    else toast.error(result.error ?? "Couldn't delete case study.");
  }

  const columns: AdminColumn<CaseStudy>[] = [
    { header: "Project", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.project_title}</span> },
    { header: "Client", cell: (row) => row.client_name },
    { header: "Industry", cell: (row) => row.industry ?? "—" },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Case Studies" description="Showcase measurable results for client projects." actionLabel="New case study" onAction={openCreate} />
      <AdminTable columns={columns} rows={caseStudies} onEdit={openEdit} onDelete={setDeleteTarget} emptyTitle="No case studies yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit case study" : "New case study"} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientName">Client name</Label>
              <Input id="clientName" name="clientName" defaultValue={editing?.client_name} required />
            </div>
            <div>
              <Label htmlFor="industry">Industry</Label>
              <Input id="industry" name="industry" defaultValue={editing?.industry ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="projectTitle">Project title</Label>
            <Input id="projectTitle" name="projectTitle" required value={titleValue} onChange={(e) => setTitleValue(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={editing?.slug ?? slugify(titleValue)} key={editing?.id ?? titleValue} required />
          </div>
          <div>
            <Label htmlFor="challenge">Challenge</Label>
            <Textarea id="challenge" name="challenge" defaultValue={editing?.challenge ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="strategy">Strategy</Label>
            <Textarea id="strategy" name="strategy" defaultValue={editing?.strategy ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="solution">Solution</Label>
            <Textarea id="solution" name="solution" defaultValue={editing?.solution ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="execution">Execution</Label>
            <Textarea id="execution" name="execution" defaultValue={editing?.execution ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="results">Results (narrative)</Label>
            <Textarea id="results" name="results" defaultValue={editing?.results ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="metrics">Headline metrics (one per line, "Label: Value")</Label>
            <Textarea
              id="metrics"
              name="metrics"
              rows={3}
              defaultValue={editing?.metrics?.map((m) => `${m.label}: ${m.value}`).join("\n") ?? ""}
              placeholder={"Leads: +120%\nROAS: +85%\nTraffic: +70%"}
            />
            <FieldHint>Shown as the highlighted stats on the case study card and page.</FieldHint>
          </div>
          <div>
            <Label htmlFor="servicesUsed">Services used (one per line)</Label>
            <Textarea id="servicesUsed" name="servicesUsed" defaultValue={editing?.services_used?.join("\n") ?? ""} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="projectDuration">Project duration</Label>
              <Input id="projectDuration" name="projectDuration" defaultValue={editing?.project_duration ?? ""} placeholder="e.g. 6 months" />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={editing?.status ?? "draft"}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input id="featured" name="featured" type="checkbox" defaultChecked={editing?.featured} className="accent-[var(--color-magenta)]" />
            <Label htmlFor="featured" className="mb-0">Featured on homepage</Label>
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Create case study"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.project_title ?? ""} />
    </div>
  );
}
