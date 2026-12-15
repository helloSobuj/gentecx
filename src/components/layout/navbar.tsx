"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { mainNav } from "@/config/site";
import { Logo } from "@/components/layout/logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

export function Navbar() {
  const [isAuthenticated, setIsAuthenticated] = React.useState(false);
  const [open, setOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);
  const pathname = usePathname();

  React.useEffect(() => {
    let active = true;
    const supabase = createClient();

    supabase.auth.getUser().then(({ data: { user } }) => {
      if (active) setIsAuthenticated(!!user);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) setIsAuthenticated(!!session?.user);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- close mobile menu on route change
  React.useEffect(() => setOpen(false), [pathname]);

  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b transition-colors",
        scrolled
          ? "border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur"
          : "border-transparent bg-transparent"
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-8 lg:flex">
          {mainNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "text-sm font-medium text-[var(--muted)] transition-colors hover:text-[var(--fg)]",
                pathname === item.href && "text-[var(--fg)]"
              )}
            >
              {item.title}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button href={isAuthenticated ? "/dashboard" : "/auth/login"} variant="ghost" size="sm">
            {isAuthenticated ? "Dashboard" : "Login"}
          </Button>
          <Button href="/contact" size="sm">
            Start Your Project
          </Button>
        </div>

        <button
          className="p-2 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-[var(--border)] bg-[var(--bg)] px-6 py-4 lg:hidden">
          <nav className="flex flex-col gap-4">
            {mainNav.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm font-medium text-[var(--fg)]">
                {item.title}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2">
              <Button href={isAuthenticated ? "/dashboard" : "/auth/login"} variant="outline" size="sm">
                {isAuthenticated ? "Dashboard" : "Login"}
              </Button>
              <Button href="/contact" size="sm">
                Start Your Project
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
