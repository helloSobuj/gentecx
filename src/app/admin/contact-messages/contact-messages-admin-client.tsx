"use client";

import * as React from "react";
import { toast } from "sonner";
import { AdminTable, type AdminColumn } from "@/components/admin/admin-table";
import { AdminPageHeader } from "@/components/admin/admin-helpers";
import { Dialog } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import { toggleHandled } from "./actions";
import type { ContactSubmission } from "@/types/database";

export function ContactMessagesAdminClient({ messages }: { messages: ContactSubmission[] }) {
  const [viewing, setViewing] = React.useState<ContactSubmission | null>(null);

  async function handleToggle(msg: ContactSubmission) {
    const result = await toggleHandled(msg.id, !msg.handled);
    if (result.success) toast.success(msg.handled ? "Marked as unhandled." : "Marked as handled.");
    else toast.error(result.error ?? "Couldn't update.");
  }

  const columns: AdminColumn<ContactSubmission>[] = [
    {
      header: "Name",
      cell: (row) => (
        <button onClick={() => setViewing(row)} className="font-medium text-[var(--color-magenta)]">
          {row.name}
        </button>
      ),
    },
    { header: "Email", cell: (row) => row.email },
    { header: "Service", cell: (row) => row.service_interested ?? "—" },
    { header: "Received", cell: (row) => formatDate(row.created_at) },
    { header: "Status", cell: (row) => <Badge status={row.handled ? "resolved" : "open"}>{row.handled ? "Handled" : "New"}</Badge> },
  ];

  return (
    <div>
      <AdminPageHeader title="Contact Messages" description="Inquiries submitted through the public contact form." />
      <AdminTable columns={columns} rows={messages} emptyTitle="No messages yet" />

      <Dialog open={!!viewing} onClose={() => setViewing(null)} title={viewing?.name ?? ""} description={viewing?.email}>
        {viewing && (
          <div className="space-y-3 text-sm">
            {viewing.phone && <p><span className="text-[var(--muted)]">Phone: </span>{viewing.phone}</p>}
            {viewing.company && <p><span className="text-[var(--muted)]">Company: </span>{viewing.company}</p>}
            {viewing.service_interested && <p><span className="text-[var(--muted)]">Service: </span>{viewing.service_interested}</p>}
            {viewing.budget && <p><span className="text-[var(--muted)]">Budget: </span>{viewing.budget}</p>}
            <p className="rounded-lg bg-[var(--surface)] p-3 text-[var(--fg)]">{viewing.message}</p>
            <Button size="sm" variant="outline" onClick={() => handleToggle(viewing)}>
              Mark as {viewing.handled ? "unhandled" : "handled"}
            </Button>
          </div>
        )}
      </Dialog>
    </div>
  );
}
