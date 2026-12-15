import Link from "next/link";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyProjects } from "@/lib/data/dashboard";
import { Card, Badge, EmptyState } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export default async function ProjectsPage() {
  const ctx = await requireClientBusiness();
  const projects = await getMyProjects(ctx.business.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Projects</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Track progress across every active and completed project.</p>

      <div className="mt-6 space-y-4">
        {projects.length === 0 ? (
          <EmptyState title="No projects yet" description="Projects created by your account manager will appear here." />
        ) : (
          projects.map((project) => (
            <Link key={project.id} href={`/dashboard/projects/${project.id}`}>
              <Card className="transition-colors hover:border-[var(--color-magenta)]">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-lg font-semibold text-[var(--fg)]">{project.title}</h2>
                    <p className="mt-1 text-sm text-[var(--muted)]">{project.services?.name}</p>
                  </div>
                  <Badge status={project.status}>{project.status.replace("_", " ")}</Badge>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-6 text-xs text-[var(--muted)]">
                  <span>Start: {formatDate(project.start_date)}</span>
                  <span>Deadline: {formatDate(project.deadline)}</span>
                </div>
                <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--border)]">
                  <div className="h-full brand-gradient" style={{ width: `${project.progress}%` }} />
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
