import { getAuditLogs } from "@/lib/data/admin";
import { AdminTableServer, type AdminServerColumn } from "@/components/admin/admin-table-server";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { formatDate } from "@/lib/utils";
import type { AuditLog } from "@/types/database";

export default async function AdminAuditLogsPage() {
  const logs = await getAuditLogs();

  const columns: AdminServerColumn<AuditLog>[] = [
    { header: "Action", cell: (row) => <span className="font-mono text-xs text-[var(--fg)]">{row.action}</span> },
    { header: "Entity", cell: (row) => (row.entity_type ? `${row.entity_type}${row.entity_id ? ` · ${row.entity_id.slice(0, 8)}` : ""}` : "—") },
    { header: "User", cell: (row) => (row.user_id ? row.user_id.slice(0, 8) : "system") },
    { header: "When", cell: (row) => formatDate(row.created_at) },
  ];

  return (
    <div>
      <AdminPageHeader title="Audit Logs" description="A record of sensitive actions across the platform (most recent 200)." />
      <AdminTableServer columns={columns} rows={logs} emptyTitle="No activity logged yet" />
    </div>
  );
}
