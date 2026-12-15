import Link from "next/link";
import { getAllBusinesses } from "@/lib/data/admin";
import { Badge } from "@/components/ui/primitives";
import { AdminTableServer, type AdminServerColumn } from "@/components/admin/admin-table-server";
import { formatDate } from "@/lib/utils";

interface BusinessRow {
  id: string;
  business_name: string;
  category: string | null;
  status: string;
  created_at: string;
  profiles?: { full_name: string } | null;
}

export default async function AdminClientsPage() {
  const businesses = (await getAllBusinesses()) as unknown as BusinessRow[];

  const columns: AdminServerColumn<BusinessRow>[] = [
    {
      header: "Business",
      cell: (row) => (
        <Link href={`/admin/clients/${row.id}`} className="font-medium text-[var(--color-magenta)]">
          {row.business_name}
        </Link>
      ),
    },
    { header: "Owner", cell: (row) => row.profiles?.full_name ?? "—" },
    { header: "Category", cell: (row) => row.category ?? "—" },
    { header: "Joined", cell: (row) => formatDate(row.created_at) },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Clients</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Every business registered on the platform.</p>
      <div className="mt-6">
        <AdminTableServer columns={columns} rows={businesses} emptyTitle="No clients yet" />
      </div>
    </div>
  );
}
