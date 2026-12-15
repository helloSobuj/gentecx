export default function Loading() {
  return (
    <div className="flex min-h-screen items-center justify-center" aria-busy="true">
      <div className="size-8 animate-spin rounded-full border-2 border-[var(--border)] border-t-[var(--color-magenta)]" />
    </div>
  );
}
