import { getAllWorkReportsAdmin, getAllBusinesses, getAllProjectsAdmin } from "@/lib/data/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { ReportsAdminClient, type ReportRow } from "./reports-admin-client";

export default async function AdminReportsPage() {
  await requireStaff();
  const [reports, businesses, projects] = await Promise.all([
    getAllWorkReportsAdmin(),
    getAllBusinesses(),
    getAllProjectsAdmin(),
  ]);
  return (
    <ReportsAdminClient
      reports={reports as unknown as ReportRow[]}
      businesses={businesses.map((b) => ({ id: b.id as string, name: b.business_name as string }))}
      projects={projects.map((p) => ({
        id: p.id as string,
        name: p.title as string,
        businessId: p.business_id as string,
      }))}
    />
  );
}
