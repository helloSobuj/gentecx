import Link from "next/link";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyInvoices } from "@/lib/data/dashboard";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function InvoicesPage() {
  const ctx = await requireClientBusiness();
  const invoices = await getMyInvoices(ctx.business.id);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Invoices</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">All invoices issued to your business.</p>

      {invoices.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No invoices yet" />
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border)]">
          <table className="w-full text-sm">
            <thead className="bg-[var(--surface)] text-left text-xs uppercase text-[var(--muted)]">
              <tr>
                <th className="px-4 py-3">Invoice #</th>
                <th className="px-4 py-3">Issued</th>
                <th className="px-4 py-3">Due</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {invoices.map((inv) => (
                <tr key={inv.id} className="hover:bg-[var(--surface)]">
                  <td className="px-4 py-3">
                    <Link href={`/dashboard/invoices/${inv.id}`} className="font-medium text-[var(--color-magenta)]">
                      {inv.invoice_number}
                    </Link>
                  </td>
                  <td className="px-4 py-3">{formatDate(inv.created_at)}</td>
                  <td className="px-4 py-3">{formatDate(inv.due_date)}</td>
                  <td className="px-4 py-3 font-medium text-[var(--fg)]">{formatCurrency(inv.total)}</td>
                  <td className="px-4 py-3">
                    <Badge status={inv.status}>{inv.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
