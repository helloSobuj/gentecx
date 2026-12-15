"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { logAudit } from "@/lib/audit";
import { notifyBusiness } from "@/lib/notify";
import { formatCurrency } from "@/lib/utils";

const INVOICE_STATUSES = ["draft", "sent", "paid", "pending", "overdue", "cancelled", "refunded"];
const PAYMENT_METHODS = ["bank_transfer", "card", "mobile_banking", "cash", "other"];
const isUuid = (v: unknown) => typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v);

export interface ActionResult {
  success: boolean;
  error?: string;
}

interface LineItem {
  description: string;
  quantity: number;
  unitPrice: number;
}

export async function createInvoice(
  businessId: string,
  items: LineItem[],
  meta: { billingPeriodStart?: string; billingPeriodEnd?: string; dueDate?: string; discount?: number; tax?: number; notes?: string }
): Promise<ActionResult> {
  const ctx = await requireStaff();
  const supabase = await createClient();

  if (!isUuid(businessId)) return { success: false, error: "Select a client." };
  items = (items ?? [])
    .map((i) => ({ description: String(i.description ?? "").trim(), quantity: Number(i.quantity), unitPrice: Number(i.unitPrice) }))
    .filter((i) => i.description !== "");
  if (items.length === 0) return { success: false, error: "Add at least one line item." };
  if (items.some((i) => !Number.isFinite(i.quantity) || i.quantity <= 0 || !Number.isFinite(i.unitPrice) || i.unitPrice < 0)) {
    return { success: false, error: "Each line item needs a quantity above 0 and a price of 0 or more." };
  }

  const subtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const discount = Math.max(0, Number(meta.discount) || 0);
  const tax = Math.max(0, Number(meta.tax) || 0);
  const total = Math.max(0, subtotal - discount + tax);

  const { data: numberResult } = await supabase.rpc("generate_invoice_number");

  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      invoice_number: numberResult ?? `GTX-${Date.now()}`,
      business_id: businessId,
      billing_period_start: meta.billingPeriodStart || null,
      billing_period_end: meta.billingPeriodEnd || null,
      subtotal,
      discount,
      tax,
      total,
      due_date: meta.dueDate || null,
      status: "sent",
      notes: meta.notes || null,
      created_by: ctx.userId,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  const { error: itemsError } = await supabase.from("invoice_items").insert(
    items.map((item, i) => ({
      invoice_id: invoice.id,
      description: item.description,
      quantity: item.quantity,
      unit_price: item.unitPrice,
      amount: item.quantity * item.unitPrice,
      display_order: i,
    }))
  );
  if (itemsError) {
    // Don't leave an invoice with no line items behind.
    await supabase.from("invoices").delete().eq("id", invoice.id);
    return { success: false, error: itemsError.message };
  }

  await Promise.all([
    logAudit(supabase, { userId: ctx.userId, action: "invoice.created", entityType: "invoices", entityId: invoice.id }),
    notifyBusiness(businessId, {
      type: "invoice_created",
      title: `New invoice: ${formatCurrency(total)}`,
      message: meta.dueDate ? `Due on ${meta.dueDate}` : "A new invoice has been issued to your account.",
      link: `/dashboard/invoices/${invoice.id}`,
    }),
  ]);
  revalidatePath("/admin/invoices");
  revalidatePath("/admin");
  revalidatePath("/dashboard/invoices");
  revalidatePath("/dashboard/payments");
  return { success: true };
}

export async function updateInvoiceStatus(invoiceId: string, status: string): Promise<ActionResult> {
  await requireStaff();
  if (!INVOICE_STATUSES.includes(status)) return { success: false, error: "Invalid invoice status." };
  const supabase = await createClient();
  const { error } = await supabase.from("invoices").update({ status }).eq("id", invoiceId);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/invoices");
  revalidatePath("/admin");
  revalidatePath("/dashboard/invoices");
  revalidatePath(`/dashboard/invoices/${invoiceId}`);
  return { success: true };
}

export async function recordPayment(
  businessId: string,
  invoiceId: string | null,
  amount: number,
  method: string,
  reference: string
): Promise<ActionResult> {
  const ctx = await requireStaff();
  if (!isUuid(businessId)) return { success: false, error: "Select a client." };
  amount = Number(amount);
  if (!Number.isFinite(amount) || amount <= 0) return { success: false, error: "Enter an amount greater than 0." };
  if (!PAYMENT_METHODS.includes(method)) method = "other";
  if (invoiceId && !isUuid(invoiceId)) invoiceId = null;
  const supabase = await createClient();

  const { error } = await supabase.from("payments").insert({
    business_id: businessId,
    invoice_id: invoiceId,
    amount,
    method,
    transaction_reference: reference || null,
    status: "paid",
    paid_at: new Date().toISOString(),
    recorded_by: ctx.userId,
  });
  if (error) return { success: false, error: error.message };

  if (invoiceId) {
    await supabase.from("invoices").update({ status: "paid" }).eq("id", invoiceId);
  }

  await Promise.all([
    logAudit(supabase, { userId: ctx.userId, action: "payment.recorded", entityType: "payments", metadata: { businessId, amount } }),
    notifyBusiness(businessId, {
      type: "payment_received",
      title: `Payment received: ${formatCurrency(amount)}`,
      message: "Thank you! Your payment has been recorded.",
      link: "/dashboard/payments",
    }),
  ]);
  revalidatePath("/admin/payments");
  revalidatePath("/admin/invoices");
  revalidatePath("/admin");
  revalidatePath("/dashboard/payments");
  revalidatePath("/dashboard/invoices");
  return { success: true };
}
