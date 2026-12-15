"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { slugify, formatCurrency } from "@/lib/utils";
import { createPackage, updatePackage, deletePackage } from "./actions";
import type { Package } from "@/types/database";

export function PackagesAdminClient({ packages }: { packages: Package[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Package | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Package | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [nameValue, setNameValue] = React.useState("");

  function openCreate() {
    setEditing(null);
    setNameValue("");
    setDialogOpen(true);
  }
  function openEdit(pkg: Package) {
    setEditing(pkg);
    setNameValue(pkg.name);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updatePackage(editing.id, formData) : await createPackage(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Package updated." : "Package created.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deletePackage(deleteTarget.id);
    if (result.success) toast.success("Package deleted.");
    else toast.error(result.error ?? "Couldn't delete package.");
  }

  const columns: AdminColumn<Package>[] = [
    { header: "Name", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.name}</span> },
    { header: "Price", cell: (row) => `${formatCurrency(row.monthly_price)}/mo` },
    { header: "Featured", cell: (row) => (row.featured ? "Yes" : "No") },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Packages" description="Manage pricing packages shown on the public site." actionLabel="Add package" onAction={openCreate} />
      <AdminTable columns={columns} rows={packages} onEdit={openEdit} onDelete={setDeleteTarget} emptyTitle="No packages yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit package" : "Add package"} className="max-w-lg">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" required value={nameValue} onChange={(e) => setNameValue(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="slug">Slug</Label>
            <Input id="slug" name="slug" defaultValue={editing?.slug ?? slugify(nameValue)} key={editing?.id ?? nameValue} required />
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={editing?.description ?? ""} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="monthlyPrice">Monthly price</Label>
              <Input id="monthlyPrice" name="monthlyPrice" type="number" min={0} required defaultValue={editing?.monthly_price} />
            </div>
            <div>
              <Label htmlFor="setupFee">Setup fee</Label>
              <Input id="setupFee" name="setupFee" type="number" min={0} defaultValue={editing?.setup_fee ?? 0} />
            </div>
          </div>
          <div>
            <Label htmlFor="deliverables">Deliverables (one per line)</Label>
            <Textarea id="deliverables" name="deliverables" defaultValue={editing?.deliverables?.join("\n") ?? ""} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="duration">Duration</Label>
              <Input id="duration" name="duration" defaultValue={editing?.duration ?? ""} placeholder="e.g. 6-month minimum" />
            </div>
            <div>
              <Label htmlFor="revisionPolicy">Revision policy</Label>
              <Input id="revisionPolicy" name="revisionPolicy" defaultValue={editing?.revision_policy ?? ""} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input id="featured" name="featured" type="checkbox" defaultChecked={editing?.featured} className="accent-[var(--color-magenta)]" />
            <Label htmlFor="featured" className="mb-0">Featured (highlighted as "Most popular")</Label>
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <Select id="status" name="status" defaultValue={editing?.status ?? "active"}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Create package"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.name ?? ""} />
    </div>
  );
}
