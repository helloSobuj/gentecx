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
import { createService, updateService, deleteService } from "./actions";
import type { Service, ServiceCategory } from "@/types/database";

export function ServicesAdminClient({ services, categories }: { services: Service[]; categories: ServiceCategory[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Service | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<Service | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [nameValue, setNameValue] = React.useState("");

  function openCreate() {
    setEditing(null);
    setNameValue("");
    setDialogOpen(true);
  }
  function openEdit(service: Service) {
    setEditing(service);
    setNameValue(service.name);
    setDialogOpen(true);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updateService(editing.id, formData) : await createService(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Service updated." : "Service created.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteService(deleteTarget.id);
    if (result.success) toast.success("Service deleted.");
    else toast.error(result.error ?? "Couldn't delete service.");
  }

  const columns: AdminColumn<Service>[] = [
    { header: "Name", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.name}</span> },
    { header: "Category", cell: (row) => row.service_categories?.name ?? "—" },
    { header: "Starting price", cell: (row) => (row.starting_price ? formatCurrency(row.starting_price) : "—") },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Services" description="Manage every service shown on the public site." actionLabel="Add service" onAction={openCreate} />
      <AdminTable columns={columns} rows={services} onEdit={openEdit} onDelete={setDeleteTarget} emptyTitle="No services yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit service" : "Add service"} className="max-w-lg">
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
            <Label htmlFor="categoryId">Category</Label>
            <Select id="categoryId" name="categoryId" defaultValue={editing?.category_id ?? ""}>
              <option value="">Uncategorized</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea id="description" name="description" defaultValue={editing?.description ?? ""} rows={2} />
          </div>
          <div>
            <Label htmlFor="features">Features (one per line)</Label>
            <Textarea id="features" name="features" defaultValue={editing?.features?.join("\n") ?? ""} rows={3} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="icon">Icon (lucide name)</Label>
              <Input id="icon" name="icon" defaultValue={editing?.icon ?? ""} placeholder="e.g. Target" />
            </div>
            <div>
              <Label htmlFor="startingPrice">Starting price</Label>
              <Input id="startingPrice" name="startingPrice" type="number" min={0} defaultValue={editing?.starting_price ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <Select id="status" name="status" defaultValue={editing?.status ?? "active"}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="seoTitle">SEO title</Label>
            <Input id="seoTitle" name="seoTitle" defaultValue={editing?.seo_title ?? ""} />
          </div>
          <div>
            <Label htmlFor="seoDescription">SEO description</Label>
            <Textarea id="seoDescription" name="seoDescription" defaultValue={editing?.seo_description ?? ""} rows={2} />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Create service"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.name ?? ""} />
    </div>
  );
}
