import { requireClientBusiness } from "@/lib/supabase/auth-helpers";
import { DashboardShell } from "@/components/dashboard/shell";
import { logoutAction } from "@/app/auth/actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireClientBusiness();

  return (
    <DashboardShell
      nav="client"
      portalLabel="Client Portal"
      user={{
        name: ctx.profile?.full_name ?? "Client",
        email: ctx.email,
        avatarUrl: ctx.profile?.avatar_url,
      }}
      onLogout={logoutAction}
    >
      {children}
    </DashboardShell>
  );
}
