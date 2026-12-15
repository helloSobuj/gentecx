import * as React from "react";
import { cn } from "@/lib/utils";
import { statusTone, initials } from "@/lib/utils";
import { Inbox } from "lucide-react";

export const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6",
      className
    )}
    {...props}
  />
);

const toneClasses: Record<string, string> = {
  success: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  warning: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  danger: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300",
  info: "bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
  neutral: "bg-[var(--border)] text-[var(--muted)]",
};

export const Badge = ({
  children,
  status,
  className,
}: {
  children: React.ReactNode;
  status?: string;
  className?: string;
}) => {
  const tone = status ? statusTone(status) : "neutral";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium capitalize",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
};

export const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse rounded-md bg-[var(--border)]", className)} />
);

export const EmptyState = ({
  title,
  description,
  action,
  icon: Icon = Inbox,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  icon?: React.ElementType;
}) => (
  <div className="flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--border)] px-6 py-16 text-center">
    <Icon className="mb-3 size-8 text-[var(--muted)]" />
    <p className="font-display text-base font-semibold text-[var(--fg)]">{title}</p>
    {description && <p className="mt-1 max-w-sm text-sm text-[var(--muted)]">{description}</p>}
    {action && <div className="mt-4">{action}</div>}
  </div>
);

export const Avatar = ({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) => {
  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- user-uploaded avatars aren't known at build time
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="rounded-full object-cover"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <div
      className="flex items-center justify-center rounded-full bg-[var(--color-soft-pink)] font-display text-sm font-semibold text-[var(--color-magenta-dark)]"
      style={{ width: size, height: size }}
    >
      {initials(name)}
    </div>
  );
};
