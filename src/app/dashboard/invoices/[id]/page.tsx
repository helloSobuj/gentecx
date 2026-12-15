import { notFound } from "next/navigation";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getInvoiceById } from "@/lib/data/dashboard";
import { Badge } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { PrintButton } from "@/components/dashboard/print-button";

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireClientBusiness();
  const invoice = await getInvoiceById(ctx.business.id, id);

  if (!invoice) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Invoice {invoice.invoice_number}</h1>
        <PrintButton />
      </div>

      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-8 print:border-0 print:p-0">
        <div className="flex items-start justify-between border-b border-[var(--border)] pb-6">
          <div>
            <p className="font-display text-xl font-bold text-[var(--fg)]">Gentecx</p>
            <p className="mt-1 text-xs text-[var(--muted)]">{siteConfig.contact.address}</p>
            <p className="text-xs text-[var(--muted)]">{siteConfig.contact.email}</p>
          </div>
          <div className="text-right">
            <Badge status={invoice.status}>{invoice.status}</Badge>
            <p className="mt-2 text-xs text-[var(--muted)]">Issued: {formatDate(invoice.created_at)}</p>
            <p className="text-xs text-[var(--muted)]">Due: {formatDate(invoice.due_date)}</p>
          </div>
        </div>

        {(invoice.billing_period_start || invoice.billing_period_end) && (
          <p className="mt-4 text-xs text-[var(--muted)]">
            Billing period: {formatDate(invoice.billing_period_start)} – {formatDate(invoice.billing_period_end)}
          </p>
        )}

        <table className="mt-6 w-full text-sm">
          <thead className="border-b border-[var(--border)] text-left text-xs uppercase text-[var(--muted)]">
            <tr>
              <th className="py-2">Description</th>
              <th className="py-2 text-right">Qty</th>
              <th className="py-2 text-right">Unit price</th>
              <th className="py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border)]">
            {invoice.invoice_items?.map((item) => (
              <tr key={item.id}>
                <td className="py-3">{item.description}</td>
                <td className="py-3 text-right">{item.quantity}</td>
                <td className="py-3 text-right">{formatCurrency(item.unit_price)}</td>
                <td className="py-3 text-right font-medium text-[var(--fg)]">{formatCurrency(item.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-6 flex justify-end">
          <div className="w-56 space-y-2 text-sm">
            <div className="flex justify-between text-[var(--muted)]">
              <span>Subtotal</span>
              <span>{formatCurrency(invoice.subtotal)}</span>
            </div>
            {invoice.discount > 0 && (
              <div className="flex justify-between text-[var(--muted)]">
                <span>Discount</span>
                <span>-{formatCurrency(invoice.discount)}</span>
              </div>
            )}
            {invoice.tax > 0 && (
              <div className="flex justify-between text-[var(--muted)]">
                <span>Tax</span>
                <span>{formatCurrency(invoice.tax)}</span>
              </div>
            )}
            <div className="flex justify-between border-t border-[var(--border)] pt-2 font-display text-base font-bold text-[var(--fg)]">
              <span>Total</span>
              <span>{formatCurrency(invoice.total)}</span>
            </div>
          </div>
        </div>

        {invoice.notes && <p className="mt-6 text-xs text-[var(--muted)]">{invoice.notes}</p>}
      </div>
    </div>
  );
}
