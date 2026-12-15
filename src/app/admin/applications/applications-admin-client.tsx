"use client";

import * as React from "react";
import { toast } from "sonner";
import { Download } from "lucide-react";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Select, Textarea, Label } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { updateApplicationStage, updateApplicationNotes } from "./actions";
import type { JobApplication } from "@/types/database";

const stages = ["applied", "screening", "shortlisted", "interview", "final_review", "selected", "rejected"];

export function ApplicationsAdminClient({ applications }: { applications: JobApplication[] }) {
  const [notesTarget, setNotesTarget] = React.useState<JobApplication | null>(null);
  const [notesValue, setNotesValue] = React.useState("");
  const [saving, setSaving] = React.useState(false);

  async function handleStageChange(id: string, stage: string) {
    const result = await updateApplicationStage(id, stage);
    if (result.success) toast.success("Stage updated.");
    else toast.error(result.error ?? "Couldn't update stage.");
  }

  async function handleSaveNotes() {
    if (!notesTarget) return;
    setSaving(true);
    const result = await updateApplicationNotes(notesTarget.id, notesValue);
    setSaving(false);
    if (result.success) {
      toast.success("Notes saved.");
      setNotesTarget(null);
    } else {
      toast.error(result.error ?? "Couldn't save notes.");
    }
  }

  const columns: AdminColumn<JobApplication>[] = [
    { header: "Candidate", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.full_name}</span> },
    { header: "Applied for", cell: (row) => row.jobs?.title ?? "—" },
    { header: "Email", cell: (row) => row.email },
    { header: "Applied", cell: (row) => formatDate(row.created_at) },
    {
      header: "Resume",
      cell: (row) => (
        <a href={row.resume_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-[var(--color-magenta)]">
          <Download className="size-3.5" /> View
        </a>
      ),
    },
    {
      header: "Stage",
      cell: (row) => (
        <Select defaultValue={row.stage} className="h-8 py-1 text-xs capitalize" onChange={(e) => handleStageChange(row.id, e.target.value)}>
          {stages.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.replace("_", " ")}
            </option>
          ))}
        </Select>
      ),
    },
    {
      header: "Notes",
      cell: (row) => (
        <button
          onClick={() => {
            setNotesTarget(row);
            setNotesValue(row.internal_notes ?? "");
          }}
          className="text-xs text-[var(--color-magenta)]"
        >
          {row.internal_notes ? "Edit notes" : "Add notes"}
        </button>
      ),
    },
  ];

  return (
    <div>
      <AdminPageHeader title="Job Applications" description="Review candidates and move them through the hiring pipeline." />
      <AdminTable columns={columns} rows={applications} emptyTitle="No applications yet" />

      <Dialog open={!!notesTarget} onClose={() => setNotesTarget(null)} title={`Notes: ${notesTarget?.full_name ?? ""}`}>
        <div className="space-y-4">
          <div>
            <Label htmlFor="notes">Internal notes</Label>
            <Textarea id="notes" rows={5} value={notesValue} onChange={(e) => setNotesValue(e.target.value)} />
          </div>
          <Button onClick={handleSaveNotes} loading={saving} className="w-full">
            Save notes
          </Button>
        </div>
      </Dialog>
    </div>
  );
}
