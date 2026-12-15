"use client";

import * as React from "react";
import { toast } from "sonner";
import { Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { replyToTicket } from "../actions";
import type { TicketMessage } from "@/types/database";

export function ReplyThread({ ticketId, messages, currentUserId }: { ticketId: string; messages: TicketMessage[]; currentUserId: string }) {
  const [message, setMessage] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    const result = await replyToTicket(ticketId, message);
    setSubmitting(false);
    if (result.success) {
      setMessage("");
    } else {
      toast.error(result.error ?? "Couldn't send reply.");
    }
  }

  return (
    <div>
      <div className="space-y-3">
        {messages.map((m) => {
          const isMine = m.sender_id === currentUserId;
          return (
            <div
              key={m.id}
              className={`max-w-[80%] rounded-lg border p-3 text-sm ${
                isMine ? "ml-auto border-[var(--color-magenta)]/30 bg-[var(--color-soft-pink)]/30" : "border-[var(--border)]"
              }`}
            >
              <p className="text-[var(--fg)]">{m.message}</p>
              <p className="mt-1 text-[10px] text-[var(--muted)]">{formatDate(m.created_at)}</p>
            </div>
          );
        })}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-3">
        <Textarea
          placeholder="Write a reply..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={2}
          className="flex-1"
        />
        <Button type="submit" loading={submitting}>
          Send
        </Button>
      </form>
    </div>
  );
}
