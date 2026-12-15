import { notFound } from "next/navigation";
import { FileText } from "lucide-react";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getProjectById } from "@/lib/data/dashboard";
import { Card, Badge, EmptyState } from "@/components/ui/primitives";
import { formatDate, formatCurrency } from "@/lib/utils";
import { CommentThread } from "./comment-thread";

export default async function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireClientBusiness();
  const { project, files, comments } = await getProjectById(ctx.business.id, id);

  if (!project) notFound();

  return (
    <div className="max-w-3xl space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--fg)]">{project.title}</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">{project.services?.name}</p>
        </div>
        <Badge status={project.status}>{project.status.replace("_", " ")}</Badge>
      </div>

      <Card>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[var(--muted)]">Start date</p>
            <p className="text-sm text-[var(--fg)]">{formatDate(project.start_date)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted)]">Deadline</p>
            <p className="text-sm text-[var(--fg)]">{formatDate(project.deadline)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted)]">Budget</p>
            <p className="text-sm text-[var(--fg)]">{formatCurrency(project.budget)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--muted)]">Progress</p>
            <p className="text-sm text-[var(--fg)]">{project.progress}%</p>
          </div>
        </div>
        {project.description && <p className="mt-4 text-sm text-[var(--muted)]">{project.description}</p>}
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Files</h2>
        <div className="mt-3 space-y-2">
          {files.length === 0 ? (
            <p className="text-sm text-[var(--muted)]">No files shared yet.</p>
          ) : (
            files.map((file) => (
              <a
                key={file.id}
                href={file.file_url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm text-[var(--fg)] hover:border-[var(--color-magenta)]"
              >
                <FileText className="size-4 text-[var(--muted)]" /> {file.file_name}
              </a>
            ))
          )}
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Comments</h2>
        <div className="mt-3">
          <CommentThread projectId={project.id} comments={comments} />
        </div>
      </Card>
    </div>
  );
}
