import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Wordmark placeholder. Replace with the real Gentecx logo file:
 * swap this component's contents for an <Image src="/images/logo.svg" .../>
 * once the brand asset is added to /public/images.
 */
export function Logo({ className, dark }: { className?: string; dark?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2", className)}>
      <span className="flex size-8 items-center justify-center rounded-lg brand-gradient font-display text-sm font-bold text-white">
        G
      </span>
      <span className={cn("font-display text-lg font-bold tracking-tight", dark ? "text-white" : "text-[var(--fg)]")}>
        Gentecx
      </span>
    </Link>
  );
}
