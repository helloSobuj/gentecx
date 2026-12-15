"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { notifyBusiness } from "@/lib/notify";

const TICKET_STATUSES = ["open", "in_progress", "waiting_for_client", "resolved", "closed"];

export interface ActionResult {
  success: boolean;
  error?: string;
}

export async function adminReplyToTicket(ticketId: string, message: string): Promise<ActionResult> {
  const ctx = await requireStaff();
  if (!message.trim()) return { success: false, error: "Message can't be empty." };
  const supabase = await createClient();

  const { error } = await supabase.from("ticket_messages").insert({
    ticket_id: ticketId,
    sender_id: ctx.userId,
    message: message.trim(),
  });
  if (error) return { success: false, error: error.message };

  // A staff reply means the ball is back in the client's court.
  const { data: ticket } = await supabase
    .from("support_tickets")
    .update({ status: "waiting_for_client" })
    .eq("id", ticketId)
    .select("business_id, subject")
    .maybeSingle();

  if (ticket?.business_id) {
    await notifyBusiness(ticket.business_id, {
      type: "support_reply",
      title: `New reply: ${ticket.subject}`,
      message: message.trim().slice(0, 140),
      link: `/dashboard/messages/${ticketId}`,
    });
  }

  revalidatePath(`/admin/tickets/${ticketId}`);
  revalidatePath("/admin/tickets");
  revalidatePath(`/dashboard/messages/${ticketId}`);
  revalidatePath("/dashboard/messages");
  return { success: true };
}

export async function updateTicketStatus(ticketId: string, status: string): Promise<ActionResult> {
  await requireStaff();
  if (!TICKET_STATUSES.includes(status)) return { success: false, error: "Invalid status." };
  const supabase = await createClient();
  const { error } = await supabase.from("support_tickets").update({ status }).eq("id", ticketId);
  if (error) return { success: false, error: error.message };
  revalidatePath("/admin/tickets");
  revalidatePath(`/admin/tickets/${ticketId}`);
  return { success: true };
}

export async function assignTicket(ticketId: string, userId: string): Promise<ActionResult> {
  await requireStaff();
  const supabase = await createClient();
  const { error } = await supabase.from("support_tickets").update({ assigned_to: userId }).eq("id", ticketId);
  if (error) return { success: false, error: error.message };
  revalidatePath(`/admin/tickets/${ticketId}`);
  return { success: true };
}
