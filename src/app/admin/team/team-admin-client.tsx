"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader, DeleteConfirmDialog } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge, Avatar } from "@/components/ui/primitives";
import { createTeamMember, updateTeamMember, deleteTeamMember } from "./actions";
import type { TeamMember } from "@/types/database";

export function TeamAdminClient({ team }: { team: TeamMember[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<TeamMember | null>(null);
  const [deleteTarget, setDeleteTarget] = React.useState<TeamMember | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = editing ? await updateTeamMember(editing.id, formData) : await createTeamMember(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success(editing ? "Team member updated." : "Team member added.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    const result = await deleteTeamMember(deleteTarget.id);
    if (result.success) toast.success("Team member removed.");
    else toast.error(result.error ?? "Couldn't remove team member.");
  }

  const columns: AdminColumn<TeamMember>[] = [
    {
      header: "Name",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Avatar name={row.full_name} src={row.photo_url} size={28} />
          <span className="font-medium text-[var(--fg)]">{row.full_name}</span>
        </div>
      ),
    },
    { header: "Designation", cell: (row) => row.designation },
    { header: "Department", cell: (row) => row.department ?? "—" },
    { header: "Featured", cell: (row) => (row.featured ? "Yes" : "No") },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Team" description="Manage team profiles shown on the public site." actionLabel="Add team member" onAction={() => { setEditing(null); setDialogOpen(true); }} />
      <AdminTable columns={columns} rows={team} onEdit={(row) => { setEditing(row); setDialogOpen(true); }} onDelete={setDeleteTarget} emptyTitle="No team members yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title={editing ? "Edit team member" : "Add team member"} className="max-w-lg">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <div>
            <Label htmlFor="photo">Photo</Label>
            <Input id="photo" name="photo" type="file" accept="image/*" />
          </div>
          <div>
            <Label htmlFor="fullName">Full name</Label>
            <Input id="fullName" name="fullName" defaultValue={editing?.full_name} required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="designation">Designation</Label>
              <Input id="designation" name="designation" defaultValue={editing?.designation} required />
            </div>
            <div>
              <Label htmlFor="department">Department</Label>
              <Input id="department" name="department" defaultValue={editing?.department ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" name="bio" defaultValue={editing?.bio ?? ""} rows={2} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="experienceYears">Years of experience</Label>
              <Input id="experienceYears" name="experienceYears" type="number" min={0} defaultValue={editing?.experience_years ?? ""} />
            </div>
            <div>
              <Label htmlFor="rating">Rating (0-5)</Label>
              <Input id="rating" name="rating" type="number" min={0} max={5} step={0.1} defaultValue={editing?.rating ?? ""} />
            </div>
          </div>
          <div>
            <Label htmlFor="skills">Skills (one per line)</Label>
            <Textarea id="skills" name="skills" defaultValue={editing?.skills?.join("\n") ?? ""} rows={2} />
          </div>
          <div className="flex items-center gap-2">
            <input id="featured" name="featured" type="checkbox" defaultChecked={editing?.featured} className="accent-[var(--color-magenta)]" />
            <Label htmlFor="featured" className="mb-0">Featured on homepage</Label>
          </div>
          <div>
            <Label htmlFor="status">Status</Label>
            <Select id="status" name="status" defaultValue={editing?.status ?? "active"}>
              <option value="active">Active</option>
              <option value="inactive">Hidden</option>
            </Select>
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            {editing ? "Save changes" : "Add team member"}
          </Button>
        </form>
      </Dialog>

      <DeleteConfirmDialog open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} itemLabel={deleteTarget?.full_name ?? ""} />
    </div>
  );
}
