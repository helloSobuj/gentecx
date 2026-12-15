import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo className="mb-8" />
      <p className="font-display text-6xl font-bold brand-gradient-text">404</p>
      <h1 className="mt-4 font-display text-2xl font-bold text-[var(--fg)]">Page not found</h1>
      <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <div className="mt-8 flex gap-3">
        <Button href="/">Back to homepage</Button>
        <Link href="/contact" className="flex items-center text-sm text-[var(--color-magenta)]">
          Contact us
        </Link>
      </div>
    </div>
  );
}
