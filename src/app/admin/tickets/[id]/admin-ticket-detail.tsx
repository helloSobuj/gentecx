"use client";

import * as React from "react";
import { toast } from "sonner";
import { Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { adminReplyToTicket, updateTicketStatus } from "../actions";
import type { TicketMessage } from "@/types/database";

const statuses = ["open", "in_progress", "waiting_for_client", "resolved", "closed"];

export function AdminTicketDetail({
  ticketId,
  status,
  messages,
  currentUserId,
}: {
  ticketId: string;
  status: string;
  messages: TicketMessage[];
  currentUserId: string;
}) {
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleReply(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const result = await adminReplyToTicket(ticketId, message);
    setSubmitting(false);
    if (result.success) {
      setMessage("");
    } else {
      toast.error(result.error ?? "Couldn't send reply.");
    }
  }

  async function handleStatusChange(newStatus: string) {
    const result = await updateTicketStatus(ticketId, newStatus);
    if (result.success) toast.success("Status updated.");
    else toast.error(result.error ?? "Couldn't update status.");
  }

  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Select defaultValue={status} className="w-48 capitalize" onChange={(e) => handleStatusChange(e.target.value)}>
          {statuses.map((s) => (
            <option key={s} value={s} className="capitalize">
              {s.replace(/_/g, " ")}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-3">
        {messages.map((m) => {
          const isStaff = m.sender_id === currentUserId;
          return (
            <div
              key={m.id}
              className={`max-w-[80%] rounded-lg border p-3 text-sm ${
                isStaff ? "ml-auto border-[var(--color-magenta)]/30 bg-[var(--color-soft-pink)]/30" : "border-[var(--border)]"
              }`}
            >
              <p className="text-[var(--fg)]">{m.message}</p>
              <p className="mt-1 text-[10px] text-[var(--muted)]">{formatDate(m.created_at)}</p>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleReply} className="mt-4 flex gap-3">
        <Textarea placeholder="Write a reply..." value={message} onChange={(e) => setMessage(e.target.value)} rows={2} className="flex-1" />
        <Button type="submit" loading={submitting}>
          Send
        </Button>
      </form>
    </div>
  );
}
