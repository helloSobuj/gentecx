import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { Card } from "@/components/ui/primitives";
import { ChangePasswordForm } from "./change-password-form";

export default async function SecurityPage() {
  const ctx = await requireClientBusiness();

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Security</h1>
        <p className="mt-1 text-sm text-[var(--muted)]">Manage your password and account security.</p>
      </div>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Change password</h2>
        <div className="mt-4">
          <ChangePasswordForm />
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Account</h2>
        <div className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Email</span>
            <span className="text-[var(--fg)]">{ctx.email}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[var(--muted)]">Two-factor authentication</span>
            <span className="text-[var(--muted)]">Coming soon</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
