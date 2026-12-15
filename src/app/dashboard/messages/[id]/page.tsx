import { notFound } from "next/navigation";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getTicketWithMessages } from "@/lib/data/dashboard";
import { Badge, Card } from "@/components/ui/primitives";
import { ReplyThread } from "./reply-thread";

export default async function TicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireClientBusiness();
  const { ticket, messages } = await getTicketWithMessages(ctx.business.id, id);

  if (!ticket) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-[var(--fg)]">{ticket.subject}</h1>
        <div className="flex gap-2">
          <Badge status={ticket.priority}>{ticket.priority}</Badge>
          <Badge status={ticket.status}>{ticket.status.replace(/_/g, " ")}</Badge>
        </div>
      </div>
      <Card>
        <ReplyThread ticketId={ticket.id} messages={messages} currentUserId={ctx.userId} />
      </Card>
    </div>
  );
}
