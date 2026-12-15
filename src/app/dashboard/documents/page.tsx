import { FileText } from "lucide-react";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { Card, EmptyState } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export default async function DocumentsPage() {
  const ctx = await requireClientBusiness();
  const businessId = ctx.business.id;
  const supabase = await createClient();

  const [{ data: projectFiles }, { data: storedDocs }] = await Promise.all([
    supabase
      .from("project_files")
      .select("*, projects!inner(business_id, title)")
      .eq("projects.business_id", businessId)
      .order("created_at", { ascending: false }),
    supabase.storage.from("documents").list(businessId, { sortBy: { column: "created_at", order: "desc" } }),
  ]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Documents</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Files shared by your Gentecx team, organized by project.</p>

      <div className="mt-6 space-y-6">
        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Project files</h2>
          <div className="mt-3 space-y-2">
            {!projectFiles || projectFiles.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">No project files yet.</p>
            ) : (
              projectFiles.map((file) => (
                <a
                  key={file.id}
                  href={file.file_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm hover:border-[var(--color-magenta)]"
                >
                  <span className="flex items-center gap-2 text-[var(--fg)]">
                    <FileText className="size-4 text-[var(--muted)]" /> {file.file_name}
                  </span>
                  <span className="text-xs text-[var(--muted)]">{formatDate(file.created_at)}</span>
                </a>
              ))
            )}
          </div>
        </Card>

        <Card>
          <h2 className="font-display text-base font-semibold text-[var(--fg)]">Other documents</h2>
          <div className="mt-3 space-y-2">
            {!storedDocs || storedDocs.length === 0 ? (
              <EmptyState title="No documents uploaded yet" />
            ) : (
              storedDocs.map((doc) => (
                <div key={doc.id ?? doc.name} className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] px-3 py-2.5 text-sm">
                  <span className="flex items-center gap-2 text-[var(--fg)]">
                    <FileText className="size-4 text-[var(--muted)]" /> {doc.name}
                  </span>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
