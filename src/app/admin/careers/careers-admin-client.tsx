"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { slugify } from "@/lib/utils";
import { createJob, updateJob, deleteJob } from "./actions";
import type { Job } from "@/types/database";

const employmentTypes = ["full_time", "part_time", "internship", "contract", "remote", "hybrid"];

export function CareersAdminClient({ jobs }: { jobs: Job[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Job | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Job | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [titleValue, setTitleValue] = React.useState("");

  function openCreate() {
    setEditing(null);
    setTitleValue("");
    setDialogOpen(true);
  }
  function openEdit(job: Job) {
    setEditing(job);
    setTitleValue(job.title);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updateJob(editing.id, formData) : await createJob(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Job updated." : "Job created.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteJob(deleteTarget.id);
    if (result.success) toast.success("Job deleted.");
    else toast.error(result.error ?? "Couldn't delete job.");
  }

  const columns: AdminColumn<Job>[] = [
    { header: "Title", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.title}</span> },
    { header: "Department", cell: (row) => row.department },
    { header: "Location", cell: (row) => row.location },
    { header: "Type", cell: (row) => <span className="capitalize">{row.employment_type.replace("_", " ")}</span> },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Careers" description="Manage open job listings." actionLabel="New job" onAction={openCreate} />
      <AdminTable columns={columns} rows={jobs} onEdit={openEdit} onDelete={setDeleteTarget} emptyTitle="No jobs posted yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit job" : "New job"} className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <Label htmlFor="title">Job title</Label>
            <Input id="title" name="title" required value={titleValue} onChange={(e) => setTitleValue(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={editing?.slug ?? slugify(titleValue)} key={editing?.id ?? titleValue} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="department">Department</Label>
              <Input id="department" name="department" defaultValue={editing?.department} required />
            </div>
            <div>
              <Label htmlFor="location">Location</Label>
              <Input id="location" name="location" defaultValue={editing?.location} required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="employmentType">Employment type</Label>
              <Select id="employmentType" name="employmentType" defaultValue={editing?.employment_type ?? "full_time"}>
                {employmentTypes.map((t) => (
                  <option key={t} value={t} className="capitalize">
                    {t.replace("_", " ")}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="experienceLevel">Experience level</Label>
              <Input id="experienceLevel" name="experienceLevel" defaultValue={editing?.experience_level ?? ""} placeholder="e.g. 2-4 years" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="salaryMin">Salary min</Label>
              <Input id="salaryMin" name="salaryMin" type="number" min={0} defaultValue={editing?.salary_min ?? ""} />
            </div>
            <div>
              <Label htmlFor="salaryMax">Salary max</Label>
              <Input id="salaryMax" name="salaryMax" type="number" min={0} defaultValue={editing?.salary_max ?? ""} />
            </div>
            <div>
              <Label htmlFor="openings">Openings</Label>
              <Input id="openings" name="openings" type="number" min={1} defaultValue={editing?.openings ?? 1} required />
            </div>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={editing?.description} rows={3} required />
          </div>
          <div>
            <Label htmlFor="responsibilities">Responsibilities (one per line)</Label>
            <Textarea id="responsibilities" name="responsibilities" defaultValue={editing?.responsibilities?.join("\n") ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="requirements">Requirements (one per line)</Label>
            <Textarea id="requirements" name="requirements" defaultValue={editing?.requirements?.join("\n") ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="skills">Skills (one per line)</Label>
            <Textarea id="skills" name="skills" defaultValue={editing?.skills?.join("\n") ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="benefits">Benefits (one per line)</Label>
            <Textarea id="benefits" name="benefits" defaultValue={editing?.benefits?.join("\n") ?? ""} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="deadline">Application deadline</Label>
              <Input id="deadline" name="deadline" type="date" defaultValue={editing?.deadline ?? ""} />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={editing?.status ?? "draft"}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="closed">Closed</option>
              </Select>
            </div>
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Create job"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.title ?? ""} />
    </div>
  );
}
