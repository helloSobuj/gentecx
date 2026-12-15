import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { Card, Badge } from "@/components/ui/primitives";
import { AdminTicketDetail } from "./admin-ticket-detail";

export default async function AdminTicketDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ctx = await requireStaff();
  const supabase = await createClient();

  const [{ data: ticket }, { data: messages }] = await Promise.all([
    supabase.from("support_tickets").select("*, businesses(business_name)").eq("id", id).maybeSingle(),
    supabase.from("ticket_messages").select("*").eq("ticket_id", id).order("created_at", { ascending: true }),
  ]);

  if (!ticket) notFound();

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold text-[var(--fg)]">{ticket.subject}</h1>
          <p className="text-sm text-[var(--muted)]">{(ticket as unknown as { businesses?: { business_name: string } }).businesses?.business_name}</p>
        </div>
        <Badge status={ticket.priority}>{ticket.priority}</Badge>
      </div>
      <Card>
        <AdminTicketDetail ticketId={ticket.id} status={ticket.status} messages={messages ?? []} currentUserId={ctx.userId} />
      </Card>
    </div>
  );
}
