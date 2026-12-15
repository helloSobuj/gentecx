import { getAllPaymentsAdmin, getAllBusinesses, getAllInvoicesAdmin } from "@/lib/data/admin";
import { PaymentsAdminClient } from "./payments-admin-client";

export default async function AdminPaymentsPage() {
  const [payments, businesses, invoices] = await Promise.all([
    getAllPaymentsAdmin(),
    getAllBusinesses(),
    getAllInvoicesAdmin(),
  ]);
  return (
    <PaymentsAdminClient
      payments={payments}
      businesses={businesses.map((b) => ({ id: b.id, business_name: b.business_name }))}
      invoices={invoices}
    />
  );
}
