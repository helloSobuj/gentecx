import { getAllJobsAdmin } from "@/lib/data/admin";
import { CareersAdminClient } from "./careers-admin-client";

export default async function AdminCareersPage() {
  const jobs = await getAllJobsAdmin();
  return <CareersAdminClient jobs={jobs} />;
}
