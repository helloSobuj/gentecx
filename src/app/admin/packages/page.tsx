import { getAllPackagesAdmin } from "@/lib/data/admin";
import { PackagesAdminClient } from "./packages-admin-client";

export default async function AdminPackagesPage() {
  const packages = await getAllPackagesAdmin();
  return <PackagesAdminClient packages={packages} />;
}
