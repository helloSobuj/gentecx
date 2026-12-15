"use client";

import * as React from "react";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/utils";
import { createInvoice, updateInvoiceStatus } from "./actions";
import type { Invoice } from "@/types/database";

interface BusinessOption {
  id: string;
  business_name: string;
}

const statuses = ["draft", "sent", "paid", "pending", "overdue", "cancelled", "refunded"];

export function InvoicesAdminClient({ invoices, businesses }: { invoices: Invoice[]; businesses: BusinessOption[] }) {
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [items, setItems] = React.useState([{ description: "", quantity: 1, unitPrice: 0 }]);
  const [submitting, setSubmitting] = React.useState(false);

  function addItem() {
    setItems((prev) => [...prev, { description: "", quantity: 1, unitPrice: 0 }]);
  }
  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index));
  }
  function updateItem(index: number, patch: Partial<(typeof items)[number]>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const businessId = formData.get("businessId")?.toString();
    if (!businessId) {
      toast.error("Select a client.");
      return;
    }
    setSubmitting(true);
    const result = await createInvoice(businessId, items, {
      billingPeriodStart: formData.get("billingPeriodStart")?.toString(),
      billingPeriodEnd: formData.get("billingPeriodEnd")?.toString(),
      dueDate: formData.get("dueDate")?.toString(),
      discount: Number(formData.get("discount") || 0),
      tax: Number(formData.get("tax") || 0),
      notes: formData.get("notes")?.toString(),
    });
    setSubmitting(false);
    if (result.success) {
      toast.success("Invoice created.");
      setDialogOpen(false);
      setItems([{ description: "", quantity: 1, unitPrice: 0 }]);
    } else {
      toast.error(result.error ?? "Couldn't create invoice.");
    }
  }

  async function handleStatusChange(id: string, status: string) {
    const result = await updateInvoiceStatus(id, status);
    if (result.success) toast.success("Invoice status updated.");
    else toast.error(result.error ?? "Couldn't update status.");
  }

  const columns: AdminColumn<Invoice>[] = [
    { header: "Invoice #", cell: (row) => <span className="font-medium text-[var(--fg)]">{row.invoice_number}</span> },
    { header: "Client", cell: (row) => (row as unknown as { businesses?: { business_name: string } }).businesses?.business_name ?? "—" },
    { header: "Total", cell: (row) => formatCurrency(row.total) },
    { header: "Due", cell: (row) => formatDate(row.due_date) },
    {
      header: "Status",
      cell: (row) => (
        <Select defaultValue={row.status} className="h-8 py-1 text-xs capitalize" onChange={(e) => handleStatusChange(row.id, e.target.value)}>
          {statuses.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s}
            </option>
          ))}
        </Select>
      ),
    },
  ];

  const total = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);

  return (
    <div>
      <AdminPageHeader title="Invoices" description="Create and manage client invoices." actionLabel="New invoice" onAction={() => setDialogOpen(true)} />
      <AdminTable columns={columns} rows={invoices} emptyTitle="No invoices yet" />

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} title="Create invoice" className="max-w-2xl">
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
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

          <div className="grid grid-cols-3 gap-4">
            <div>
              <Label htmlFor="billingPeriodStart">Billing start</Label>
              <Input id="billingPeriodStart" name="billingPeriodStart" type="date" />
            </div>
            <div>
              <Label htmlFor="billingPeriodEnd">Billing end</Label>
              <Input id="billingPeriodEnd" name="billingPeriodEnd" type="date" />
            </div>
            <div>
              <Label htmlFor="dueDate">Due date</Label>
              <Input id="dueDate" name="dueDate" type="date" />
            </div>
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <Label className="mb-0">Line items</Label>
              <Button type="button" size="sm" variant="outline" onClick={addItem}>
                <Plus className="size-3.5" /> Add item
              </Button>
            </div>
            <div className="space-y-2">
              {items.map((item, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    placeholder="Description"
                    value={item.description}
                    onChange={(e) => updateItem(i, { description: e.target.value })}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Qty"
                    value={item.quantity}
                    onChange={(e) => updateItem(i, { quantity: Number(e.target.value) })}
                    className="w-20"
                  />
                  <Input
                    type="number"
                    min={0}
                    placeholder="Unit price"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(i, { unitPrice: Number(e.target.value) })}
                    className="w-28"
                  />
                  <button type="button" onClick={() => removeItem(i)} className="px-2 text-red-600">
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="discount">Discount</Label>
              <Input id="discount" name="discount" type="number" min={0} defaultValue={0} />
            </div>
            <div>
              <Label htmlFor="tax">Tax</Label>
              <Input id="tax" name="tax" type="number" min={0} defaultValue={0} />
            </div>
          </div>

          <div>
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" name="notes" rows={2} />
          </div>

          <p className="text-right text-sm font-semibold text-[var(--fg)]">Subtotal: {formatCurrency(total)}</p>

          <Button type="submit" loading={submitting} className="w-full">
            Create invoice
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
