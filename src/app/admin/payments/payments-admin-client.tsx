"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";
import { recordPayment } from "../invoices/actions";
import type { Payment, Invoice } from "@/types/database";

interface BusinessOption {
  id: string;
  business_name: string;
}

export function PaymentsAdminClient({
  payments,
  businesses,
  invoices,
}: {
  payments: Payment[];
  businesses: BusinessOption[];
  invoices: Invoice[];
}) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const businessId = formData.get("businessId")?.toString();
    const amount = Number(formData.get("amount"));
    if (!businessId || !amount) {
      toast.error("Client and amount are required.");
      return;
    }
    setSubmitting(true);
    const result = await recordPayment(
      businessId,
      formData.get("invoiceId")?.toString() || null,
      amount,
      formData.get("method")?.toString() ?? "bank_transfer",
      formData.get("reference")?.toString() ?? ""
    );
    setSubmitting(false);
    if (result.success) {
      toast.success("Payment recorded.");
      setDialogOpen(false);
    } else {
      toast.error(result.error ?? "Couldn't record payment.");
    }
  }

  const columns: AdminColumn<Payment>[] = [
    { header: "Client", cell: (row) => (row as unknown as { businesses?: { business_name: string } }).businesses?.business_name ?? "—" },
    { header: "Amount", cell: (row) => formatCurrency(row.amount) },
    { header: "Method", cell: (row) => <span className="capitalize">{row.method.replace("_", " ")}</span> },
    { header: "Reference", cell: (row) => row.transaction_reference ?? "—" },
    { header: "Date", cell: (row) => formatDate(row.paid_at ?? row.created_at) },
    { header: "Status", cell: (row) => <Badge status={row.status}>{row.status}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Payments" description="Record and track client payments." actionLabel="Record payment" onAction={() => setDialogOpen(true)} />
      <AdminTable columns={columns} rows={payments} emptyTitle="No payments recorded yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Record payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="businessId">Client</Label>
            <Select id="businessId" name="businessId" required>
              <option value="">Select a client</option>
              {businesses.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.business_name}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <Label htmlFor="invoiceId">Related invoice (optional)</Label>
            <Select id="invoiceId" name="invoiceId">
              <option value="">None</option>
              {invoices.map((inv) => (
                <option key={inv.id} value={inv.id}>
                  {inv.invoice_number} — {formatCurrency(inv.total)}
                </option>
              ))}
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="amount">Amount</Label>
              <Input id="amount" name="amount" type="number" min={0} required />
            </div>
            <div>
              <Label htmlFor="method">Method</Label>
              <Select id="method" name="method" defaultValue="bank_transfer">
                <option value="bank_transfer">Bank transfer</option>
                <option value="card">Card</option>
                <option value="mobile_banking">Mobile banking</option>
                <option value="cash">Cash</option>
                <option value="other">Other</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="reference">Transaction reference</Label>
            <Input id="reference" name="reference" placeholder="e.g. bank ref number" />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            Record payment
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
