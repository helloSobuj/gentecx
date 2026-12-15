import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { ProfileForm } from "./profile-form";

export default async function ProfilePage() {
  const ctx = await requireClientBusiness();

  return (
    <div className="max-w-xl">
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Profile Settings</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Update your personal information.</p>
      <div className="mt-6">
        <ProfileForm profile={ctx.profile!} email={ctx.email} />
      </div>
    </div>
  );
}
