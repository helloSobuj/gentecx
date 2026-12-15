"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { AppNotification } from "@/types/database";
import { formatDate } from "@/lib/utils";

export function NotificationBell({ viewAllHref }: { viewAllHref?: string }) {
  const router = useRouter();
  const [notifications, setNotifications] = React.useState<AppNotification[]>([]);
  const [open, setOpen] = React.useState(false);
  const supabase = React.useMemo(() => createClient(), []);

  const load = React.useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(10);
    setNotifications(data ?? []);
  }, [supabase]);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional fetch-on-mount
    load();
    // Light polling so new notifications appear without a page reload.
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load();
    }, 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  async function markRead(id: string) {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    await supabase.from("notifications").update({ read: true }).eq("id", id);
  }

  async function openNotification(n: AppNotification) {
    if (!n.read) void markRead(n.id);
    setOpen(false);
    if (n.link) router.push(n.link);
  }

  async function markAllRead() {
    const ids = notifications.filter((n) => !n.read).map((n) => n.id);
    if (!ids.length) return;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    await supabase.from("notifications").update({ read: true }).in("id", ids);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="relative rounded-full p-2 text-[var(--muted)] hover:bg-[var(--border)]/50"
        aria-label="Notifications"
      >
        <Bell className="size-5" />
        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-[var(--color-magenta)] text-[9px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-50 mt-2 w-80 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] shadow-lg">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3">
              <p className="text-sm font-semibold text-[var(--fg)]">Notifications</p>
              {unreadCount > 0 && (
                <button onClick={markAllRead} className="text-xs font-medium text-[var(--color-magenta)]">
                  Mark all read
                </button>
              )}
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">You're all caught up.</p>
              ) : (
                notifications.map((n) => (
                  <button
                    key={n.id}
                    onClick={() => openNotification(n)}
                    className={`block w-full border-b border-[var(--border)] px-4 py-3 text-left last:border-b-0 hover:bg-[var(--border)]/30 ${!n.read ? "bg-[var(--color-soft-pink)]/20" : ""}`}
                  >
                    <p className="text-sm font-medium text-[var(--fg)]">{n.title}</p>
                    {n.message && <p className="mt-0.5 text-xs text-[var(--muted)]">{n.message}</p>}
                    <p className="mt-1 text-[10px] text-[var(--muted)]">{formatDate(n.created_at)}</p>
                  </button>
                ))
              )}
            </div>
            {viewAllHref && (
              <Link
                href={viewAllHref}
                onClick={() => setOpen(false)}
                className="block border-t border-[var(--border)] px-4 py-2.5 text-center text-xs font-medium text-[var(--color-magenta)]"
              >
                View all
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
