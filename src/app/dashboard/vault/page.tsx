import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { getMyCredentials } from "@/lib/data/dashboard";
import { VaultManager } from "./vault-manager";

export default async function VaultPage() {
  const ctx = await requireClientBusiness();
  const credentials = await getMyCredentials(ctx.business.id);

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Credentials Vault</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">
        Securely store hosting, domain and ad account access. Every reveal, copy and delete is logged.
      </p>
      <div className="mt-6">
        <VaultManager businessId={ctx.business.id} credentials={credentials} />
      </div>
    </div>
  );
}
