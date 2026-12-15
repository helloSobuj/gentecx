import { getAllProjectsAdmin, getAllBusinesses } from "@/lib/data/admin";
import { getActiveServices } from "@/lib/data/public";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { ProjectsAdminClient, type ProjectRow } from "./projects-admin-client";

export default async function AdminProjectsPage() {
  await requireStaff();
  const [projects, businesses, services] = await Promise.all([
    getAllProjectsAdmin(),
    getAllBusinesses(),
    getActiveServices(),
  ]);
  return (
    <ProjectsAdminClient
      projects={projects as unknown as ProjectRow[]}
      businesses={businesses.map((b) => ({ id: b.id as string, name: b.business_name as string }))}
      services={services.map((s) => ({ id: s.id, name: s.name }))}
    />
  );
}
