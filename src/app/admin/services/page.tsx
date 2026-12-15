import { getAllServicesAdmin } from "@/lib/data/admin";
import { getServiceCategories } from "@/lib/data/public";
import { ServicesAdminClient } from "./services-admin-client";

export default async function AdminServicesPage() {
  const [services, categories] = await Promise.all([getAllServicesAdmin(), getServiceCategories()]);
  return <ServicesAdminClient services={services} categories={categories} />;
}
