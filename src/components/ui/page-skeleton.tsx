/** Instant-feedback placeholders shown by loading.tsx while a page streams in. */
function Bar({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-[var(--border)]/70 ${className}`} />;
}

export function DashboardPageSkeleton() {
  return (
    <div className="space-y-8" aria-busy="true" aria-label="Loading">
      <div className="space-y-2">
        <Bar className="h-7 w-56" />
        <Bar className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5">
            <Bar className="h-4 w-24" />
            <Bar className="mt-3 h-7 w-16" />
          </div>
        ))}
      </div>
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-5">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-[var(--border)] py-3 last:border-0">
            <Bar className="h-4 w-1/3" />
            <Bar className="h-4 w-1/4" />
            <Bar className="ml-auto h-4 w-16" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function MarketingPageSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-20" aria-busy="true" aria-label="Loading">
      <Bar className="mx-auto h-4 w-32" />
      <Bar className="mx-auto mt-4 h-10 w-2/3" />
      <Bar className="mx-auto mt-4 h-5 w-1/2" />
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
            <Bar className="h-10 w-10 rounded-xl" />
            <Bar className="mt-5 h-5 w-2/3" />
            <Bar className="mt-3 h-4 w-full" />
            <Bar className="mt-2 h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}
