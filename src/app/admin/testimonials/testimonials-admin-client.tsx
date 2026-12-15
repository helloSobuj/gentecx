"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { createTestimonial, updateTestimonial, deleteTestimonial } from "./actions";
import type { Testimonial } from "@/types/database";

export function TestimonialsAdminClient({ testimonials }: { testimonials: Testimonial[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Testimonial | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Testimonial | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updateTestimonial(editing.id, formData) : await createTestimonial(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Testimonial updated." : "Testimonial added.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteTestimonial(deleteTarget.id);
    if (result.success) toast.success("Testimonial deleted.");
    else toast.error(result.error ?? "Couldn't delete testimonial.");
  }

  const columns: AdminColumn<Testimonial>[] = [
    { header: "Client", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.client_name}</span> },
    { header: "Company", cell: (row) => row.company ?? "—" },
    { header: "Rating", cell: (row) => "★".repeat(row.rating) },
    { header: "Featured", cell: (row) => (row.featured ? "Yes" : "No") },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Testimonials" description="Manage client reviews shown across the site." actionLabel="Add testimonial" onAction={() => { setEditing(null); setDialogOpen(true); }} />
      <AdminTable columns={columns} rows={testimonials} onEdit={(row) => { setEditing(row); setDialogOpen(true); }} onDelete={setDeleteTarget} emptyTitle="No testimonials yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit testimonial" : "Add testimonial"} className="max-w-lg">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="clientName">Client name</Label>
              <Input id="clientName" name="clientName" defaultValue={editing?.client_name} required />
            </div>
            <div>
              <Label htmlFor="company">Company</Label>
              <Input id="company" name="company" defaultValue={editing?.company ?? ""} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="position">Position</Label>
              <Input id="position" name="position" defaultValue={editing?.position ?? ""} />
            </div>
            <div>
              <Label htmlFor="projectService">Related service</Label>
              <Input id="projectService" name="projectService" defaultValue={editing?.project_service ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="review">Review</Label>
            <Textarea id="review" name="review" defaultValue={editing?.review} rows={3} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="rating">Rating (1-5)</Label>
              <Input id="rating" name="rating" type="number" min={1} max={5} defaultValue={editing?.rating ?? 5} required />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select id="status" name="status" defaultValue={editing?.status ?? "active"}>
                <option value="active">Active</option>
                <option value="inactive">Hidden</option>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input id="featured" name="featured" type="checkbox" defaultChecked={editing?.featured} className="accent-[var(--color-magenta)]" />
            <Label htmlFor="featured" className="mb-0">Featured on homepage</Label>
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Add testimonial"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.client_name ?? ""} />
    </div>
  );
}
