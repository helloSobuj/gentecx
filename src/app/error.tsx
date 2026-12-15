"use client";

import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Logo className="mb-8" />
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Something went wrong</h1>
      <p className="mt-2 max-w-sm text-sm text-[var(--muted)]">
        An unexpected error occurred. Our team has been notified. You can try again or head back home.
      </p>
      <div className="mt-8 flex gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button href="/" variant="outline">
          Back to homepage
        </Button>
      </div>
    </div>
  );
}
