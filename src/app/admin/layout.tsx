import { requireStaff } from "@/lib/supabase/auth-helpers";
import { DashboardShell } from "@/components/dashboard/shell";
import { logoutAction } from "@/app/auth/actions";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const ctx = await requireStaff();

  return (
    <DashboardShell
      nav="admin"
      portalLabel={ctx.role === "admin" ? "Admin Panel" : "Staff Panel"}
      user={{
        name: ctx.profile?.full_name ?? "Admin",
        email: ctx.email,
        avatarUrl: ctx.profile?.avatar_url,
      }}
      onLogout={logoutAction}
    >
      {children}
    </DashboardShell>
  );
}
