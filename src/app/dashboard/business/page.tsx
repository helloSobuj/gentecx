import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { BusinessForm } from "./business-form";

export default async function BusinessPage() {
  const ctx = await requireClientBusiness();

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">My Business</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Keep your business profile up to date for accurate reporting and targeting.</p>
      <div className="mt-6">
        <BusinessForm business={ctx.business} />
      </div>
    </div>
  );
}
