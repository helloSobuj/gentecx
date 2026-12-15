"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { createTicket } from "./actions";

export function NewTicketDialog({ businessId }: { businessId: string }) {
  const router = useRouter();
  const [open, setOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await createTicket(businessId, formData);
    setSubmitting(false);
    if (result.success) {
      toast.success("Message sent.");
      setOpen(false);
      if (result.ticketId) router.push(`/dashboard/messages/${result.ticketId}`);
    } else {
      toast.error(result.error ?? "Couldn't send message.");
    }
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <Plus className="size-4" /> New message
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Send a new message">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="subject">Subject</Label>
            <Input id="subject" name="subject" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="category">Category</Label>
              <Select id="category" name="category" defaultValue="general">
                <option value="general">General</option>
                <option value="support_request">Support request</option>
                <option value="suggestion">Suggestion</option>
                <option value="complaint">Complaint</option>
                <option value="review">Review</option>
                <option value="comment">Comment</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select id="priority" name="priority" defaultValue="medium">
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </Select>
            </div>
          </div>
          <div>
            <Label htmlFor="message">Message</Label>
            <Textarea id="message" name="message" rows={4} required />
          </div>
          <Button type="submit" loading={submitting} className="w-full">
            Send
          </Button>
        </form>
      </Dialog>
    </>
  );
}
