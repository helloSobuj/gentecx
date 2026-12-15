import Link from "next/link";
import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { Card, EmptyState } from "@/components/ui/primitives";
import { formatDate } from "@/lib/utils";

export default async function NotificationsPage() {
  const ctx = await requireClientBusiness();
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", ctx.userId)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Notifications</h1>

      <div className="mt-6 space-y-2">
        {!notifications || notifications.length === 0 ? (
          <EmptyState title="No notifications yet" />
        ) : (
          notifications.map((n) => (
            <Card key={n.id} className={!n.read ? "border-[var(--color-magenta)]/40" : undefined}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[var(--fg)]">{n.title}</p>
                  {n.message && <p className="mt-1 text-sm text-[var(--muted)]">{n.message}</p>}
                </div>
                <p className="shrink-0 text-xs text-[var(--muted)]">{formatDate(n.created_at)}</p>
              </div>
              {n.link && (
                <Link href={n.link} className="mt-2 inline-block text-xs font-medium text-[var(--color-magenta)]">
                  Open →
                </Link>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
