import Link from "next/link";
import { getAllTicketsAdmin } from "@/lib/data/admin";
import { AdminTableServer, type AdminServerColumn } from "@/components/admin/admin-table-server";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { Badge } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

interface TicketRow {
  id: string;
  subject: string;
  priority: string;
  status: string;
  updated_at: string;
  businesses?: { business_name: string } | null;
}

export default async function AdminTicketsPage() {
  const tickets = (await getAllTicketsAdmin()) as unknown as TicketRow[];

  const columns: AdminServerColumn<TicketRow>[] = [
    {
      header: "Subject",
      cell: (row) => (
        <Link href={`/admin/tickets/${row.id}`} className="font-medium text-[var(--color-magenta)]">
          {row.subject}
        </Link>
      ),
    },
    { header: "Client", cell: (row) => row.businesses?.business_name ?? "—" },
    { header: "Priority", cell: (row) => <Badge status={row.priority}>{row.priority}</Badge> },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status.replace(/_/g, " ")}</Badge> },
    { header: "Updated", cell: (row) => formatDate(row.updated_at) },
  ];

  return (
    <div>
      <AdminPageHeader title="Support Tickets" description="Respond to client messages and support requests." />
      <AdminTableServer columns={columns} rows={tickets} emptyTitle="No tickets yet" />
    </div>
  );
}
