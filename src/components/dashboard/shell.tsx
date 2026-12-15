"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut, Menu, X } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Avatar } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { clientNav } from "@/config/dashboard-nav";
import { adminNav } from "@/config/admin-nav";
import { NotificationBell } from "@/components/dashboard/notification-bell";

// Nav configs hold Lucide icon components (functions). Functions can't cross
// the Server -> Client Component boundary, so the server layout passes only a
// serialisable key and the nav list is resolved here, on the client.
const NAVS = { client: clientNav, admin: adminNav } as const;
export type DashboardNavKey = keyof typeof NAVS;

export function DashboardShell({
  nav,
  portalLabel,
  user,
  onLogout,
  children,
}: {
  nav: DashboardNavKey;
  portalLabel: string;
  user: { name: string; email: string | null; avatarUrl?: string | null };
  onLogout: () => void;
  children: React.ReactNode;
}) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname();
  const navItems = NAVS[nav];

  const sidebarContent = (
    <>
      <div className="flex h-16 items-center justify-between border-b border-[var(--border)] px-5">
        <Logo />
      </div>
      <p className="px-5 pb-2 pt-4 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
        {portalLabel}
      </p>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {navItems.map((item) => {
          const active = pathname === item.href || (item.href !== "/dashboard" && item.href !== "/admin" && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-[var(--color-soft-pink)] text-[var(--color-magenta-dark)]"
                  : "text-[var(--muted)] hover:bg-[var(--border)]/50 hover:text-[var(--fg)]"
              )}
            >
              <item.icon className="size-4 shrink-0" />
              {item.title}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-[var(--border)] p-4">
        <button onClick={onLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--muted)] hover:bg-[var(--border)]/50 hover:text-[var(--fg)]">
          <LogOut className="size-4" /> Logout
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen bg-[var(--paper)]" style={{ background: "var(--color-paper)" }}>
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex w-72 flex-col bg-[var(--surface)]">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[var(--border)] bg-[var(--surface)] px-4 lg:px-8">
          <button className="p-2 lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open menu">
            <Menu className="size-5" />
          </button>
          <div className="hidden lg:block" />
          <div className="flex items-center gap-4">
            <NotificationBell viewAllHref={nav === "client" ? "/dashboard/notifications" : undefined} />
            <div className="flex items-center gap-2.5">
              <Avatar name={user.name} src={user.avatarUrl} size={32} />
              <div className="hidden text-right sm:block">
                <p className="text-sm font-medium text-[var(--fg)]">{user.name}</p>
                <p className="text-xs text-[var(--muted)]">{user.email}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-x-hidden px-4 py-8 lg:px-8">{children}</main>
      </div>

      {mobileOpen && (
        <button
          className="fixed right-4 top-4 z-50 rounded-full bg-white p-2 shadow-lg lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-label="Close menu"
        >
          <X className="size-5" />
        </button>
      )}
    </div>
  );
}
