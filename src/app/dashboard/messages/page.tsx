import Link from "next/link";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyTickets } from "@/lib/data/dashboard";
import { Card, Badge, EmptyState } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";
import { NewTicketDialog } from "./new-ticket-dialog";

export default async function MessagesPage() {
  const ctx = await requireClientBusiness();
  const tickets = await getMyTickets(ctx.business.id);

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Messages</h1>
          <p className="mt-1 text-sm text-[var(--muted)]">Support requests, suggestions and updates from your Gentecx team.</p>
        </div>
        <NewTicketDialog businessId={ctx.business.id} />
      </div>

      <div className="mt-6 space-y-3">
        {tickets.length === 0 ? (
          <EmptyState title="No messages yet" description="Start a conversation with your account manager any time." />
        ) : (
          tickets.map((ticket) => (
            <Link key={ticket.id} href={`/dashboard/messages/${ticket.id}`}>
              <Card className="transition-colors hover:border-[var(--color-magenta)]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-[var(--fg)]">{ticket.subject}</p>
                    <p className="text-xs text-[var(--muted)]">Updated {formatDate(ticket.updated_at)}</p>
                  </div>
                  <div className="flex gap-2">
                    <Badge status={ticket.priority}>{ticket.priority}</Badge>
                    <Badge status={ticket.status}>{ticket.status.replace(/_/g, " ")}</Badge>
                  </div>
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
