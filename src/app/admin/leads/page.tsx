import { getAllLeadsAdmin } from "@/lib/data/admin";
import { AdminTableServer, type AdminServerColumn } from "@/components/admin/admin-table-server";
import { formatDate } from "@/lib/utils";
import { LeadStatusSelect } from "./lead-status-select";
import type { Lead } from "@/types/database";

export default async function AdminLeadsPage() {
  const leads = (await getAllLeadsAdmin()) as Lead[];

  const columns: AdminServerColumn<Lead>[] = [
    { header: "Name", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.name}</span> },
    { header: "Email", cell: (row) => row.email },
    { header: "Company", cell: (row) => row.company ?? "—" },
    { header: "Service", cell: (row) => row.service_interested ?? "—" },
    { header: "Source", cell: (row) => <span className="capitalize">{row.source.replace(/_/g, " ")}</span> },
    { header: "Received", cell: (row) => formatDate(row.created_at) },
    { header: "Status", cell: (row) => <LeadStatusSelect leadId={row.id} status={row.status} /> },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Leads</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Inquiries from the contact form and service pages.</p>
      <div className="mt-6">
        <AdminTableServer columns={columns} rows={leads} emptyTitle="No leads yet" />
      </div>
    </div>
  );
}
