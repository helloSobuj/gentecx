"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { notifyStaff } from "@/lib/notify";

const CATEGORIES = ["suggestion", "review", "comment", "complaint", "support_request", "general"];
const PRIORITIES = ["low", "medium", "high", "urgent"];

export interface ActionResult {
  success: boolean;
  error?: string;
  ticketId?: string;
}

export async function createTicket(businessId: string, formData: FormData): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };

  const subject = formData.get("subject")?.toString().trim();
  const message = formData.get("message")?.toString().trim();
  if (!subject || !message) return { success: false, error: "Subject and message are required." };
  const categoryRaw = formData.get("category")?.toString() || "general";
  const priorityRaw = formData.get("priority")?.toString() || "medium";
  const category = CATEGORIES.includes(categoryRaw) ? categoryRaw : "general";
  const priority = PRIORITIES.includes(priorityRaw) ? priorityRaw : "medium";

  const { data: ticket, error } = await supabase
    .from("support_tickets")
    .insert({
      business_id: businessId,
      subject,
      category,
      priority,
      created_by: user.id,
    })
    .select("id")
    .single();

  if (error) return { success: false, error: error.message };

  const { error: msgError } = await supabase.from("ticket_messages").insert({
    ticket_id: ticket.id,
    sender_id: user.id,
    message,
  });
  if (msgError) return { success: false, error: msgError.message };

  await notifyStaff({
    type: "new_message",
    title: `New support ticket: ${subject}`,
    message: message.slice(0, 140),
    link: `/admin/tickets/${ticket.id}`,
  });

  revalidatePath("/dashboard/messages");
  revalidatePath("/admin/tickets");
  return { success: true, ticketId: ticket.id };
}

export async function replyToTicket(ticketId: string, message: string): Promise<ActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "You must be signed in." };
  if (!message.trim()) return { success: false, error: "Message can't be empty." };

  const { error } = await supabase.from("ticket_messages").insert({
    ticket_id: ticketId,
    sender_id: user.id,
    message: message.trim(),
  });
  if (error) return { success: false, error: error.message };

  // A client reply means the ball is back in Gentecx's court.
  const { data: ticket } = await supabase
    .from("support_tickets")
    .update({ status: "open" })
    .eq("id", ticketId)
    .select("subject")
    .maybeSingle();

  await notifyStaff({
    type: "new_message",
    title: `Client replied: ${ticket?.subject ?? "Support ticket"}`,
    message: message.trim().slice(0, 140),
    link: `/admin/tickets/${ticketId}`,
  });

  revalidatePath(`/dashboard/messages/${ticketId}`);
  revalidatePath(`/admin/tickets/${ticketId}`);
  return { success: true };
}
