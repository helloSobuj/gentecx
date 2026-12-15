import { getAllInvoicesAdmin, getAllBusinesses } from "@/lib/data/admin";
import { InvoicesAdminClient } from "./invoices-admin-client";

export default async function AdminInvoicesPage() {
  const [invoices, businesses] = await Promise.all([getAllInvoicesAdmin(), getAllBusinesses()]);
  return (
    <InvoicesAdminClient
      invoices={invoices}
      businesses={businesses.map((b) => ({ id: b.id, business_name: b.business_name }))}
    />
  );
}
