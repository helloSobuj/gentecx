import { cn } from "@/lib/utils";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      {eyebrow && <p className="mb-3 text-sm font-semibold text-[var(--color-magenta)]">{eyebrow}</p>}
      <h2 className="font-display text-3xl font-bold tracking-tight text-[var(--fg)] md:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-relaxed text-[var(--muted)]">{description}</p>}
    </div>
  );
}
