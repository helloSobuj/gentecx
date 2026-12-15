import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyInvoices, getMyPayments } from "@/lib/data/dashboard";
import { Card, Badge, EmptyState } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function PaymentsPage() {
  const ctx = await requireClientBusiness();
  const [invoices, payments] = await Promise.all([getMyInvoices(ctx.business.id), getMyPayments(ctx.business.id)]);

  const totalBilled = invoices.reduce((sum, i) => sum + i.total, 0);
  const totalPaid = payments.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0);
  const pending = totalBilled - totalPaid;
  const nextDue = invoices
    .filter((i) => i.status === "pending" || i.status === "sent")
    .sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""))[0];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Payments</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Your billing summary and payment history.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-xs text-[var(--muted)]">Total billed</p>
          <p className="mt-1 font-display text-xl font-bold text-[var(--fg)]">{formatCurrency(totalBilled)}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--muted)]">Paid</p>
          <p className="mt-1 font-display text-xl font-bold text-emerald-600">{formatCurrency(totalPaid)}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--muted)]">Pending</p>
          <p className="mt-1 font-display text-xl font-bold text-amber-600">{formatCurrency(Math.max(pending, 0))}</p>
        </Card>
        <Card>
          <p className="text-xs text-[var(--muted)]">Next payment due</p>
          <p className="mt-1 font-display text-xl font-bold text-[var(--fg)]">{nextDue ? formatDate(nextDue.due_date) : "—"}</p>
        </Card>
      </div>

      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-[var(--fg)]">Payment history</h2>
        {payments.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="No payments recorded yet" />
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto rounded-[var(--radius-card)] border border-[var(--border)]">
            <table className="w-full text-sm">
              <thead className="bg-[var(--surface)] text-left text-xs uppercase text-[var(--muted)]">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Reference</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-3">{formatDate(p.paid_at ?? p.created_at)}</td>
                    <td className="px-4 py-3 font-medium text-[var(--fg)]">{formatCurrency(p.amount)}</td>
                    <td className="px-4 py-3 capitalize">{p.method.replace("_", " ")}</td>
                    <td className="px-4 py-3">{p.transaction_reference ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge status={p.status}>{p.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
