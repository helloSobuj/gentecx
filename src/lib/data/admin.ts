import { createClient } from "@/lib/supabase/server";

export async function getAdminOverviewStats() {
  const supabase = await createClient();

  const [
    { count: totalClients },
    { count: activeClients },
    { count: newLeads },
    { count: activeProjects },
    { data: invoices },
    { count: pendingPayments },
    { count: openTickets },
    { count: newApplications },
  ] = await Promise.all([
    supabase.from("businesses").select("*", { count: "exact", head: true }),
    supabase.from("businesses").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("leads").select("*", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("projects").select("*", { count: "exact", head: true }).neq("status", "completed"),
    supabase.from("invoices").select("total, status, created_at"),
    supabase.from("invoices").select("*", { count: "exact", head: true }).in("status", ["pending", "overdue"]),
    supabase.from("support_tickets").select("*", { count: "exact", head: true }).in("status", ["open", "in_progress"]),
    supabase.from("job_applications").select("*", { count: "exact", head: true }).eq("stage", "applied"),
  ]);

  const monthlyRevenue = (invoices ?? [])
    .filter((i) => i.status === "paid")
    .reduce((sum, i) => sum + Number(i.total), 0);

  return {
    totalClients: totalClients ?? 0,
    activeClients: activeClients ?? 0,
    newLeads: newLeads ?? 0,
    activeProjects: activeProjects ?? 0,
    monthlyRevenue,
    pendingPayments: pendingPayments ?? 0,
    openTickets: openTickets ?? 0,
    newApplications: newApplications ?? 0,
    invoices: invoices ?? [],
  };
}

export async function getAllBusinesses() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("businesses")
    .select("*, profiles!businesses_owner_id_profiles_fkey(full_name)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getBusinessDetail(businessId: string) {
  const supabase = await createClient();
  const [{ data: business }, { data: clientPackage }, { data: services }, { data: projects }, { data: invoices }, { data: tickets }] =
    await Promise.all([
      supabase.from("businesses").select("*, profiles!businesses_owner_id_profiles_fkey(full_name, phone)").eq("id", businessId).maybeSingle(),
      supabase.from("client_packages").select("*, packages!client_packages_package_id_fkey(*)").eq("business_id", businessId).order("created_at", { ascending: false }).limit(1).maybeSingle(),
      supabase.from("client_services").select("*, services(*)").eq("business_id", businessId),
      supabase.from("projects").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
      supabase.from("invoices").select("*").eq("business_id", businessId).order("created_at", { ascending: false }),
      supabase.from("support_tickets").select("*").eq("business_id", businessId).order("updated_at", { ascending: false }),
    ]);
  return { business, clientPackage, services: services ?? [], projects: projects ?? [], invoices: invoices ?? [], tickets: tickets ?? [] };
}


export async function getAllProjectsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*, businesses(business_name), services(name)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllWorkReportsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("work_reports")
    .select("*, businesses(business_name), projects(title), report_metrics(*)")
    .order("report_month", { ascending: false });
  return data ?? [];
}

export async function getAllServicesAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("services").select("*, service_categories(*)").order("display_order");
  return data ?? [];
}

export async function getAllPackagesAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("packages").select("*").order("display_order");
  return data ?? [];
}

export async function getAllTeamAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("team_members").select("*").order("display_order");
  return data ?? [];
}

export async function getAllTestimonialsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("testimonials").select("*").order("testimonial_date", { ascending: false });
  return data ?? [];
}

export async function getAllBlogPostsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("blog_posts").select("*, blog_categories(*)").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllCaseStudiesAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("case_studies").select("*").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllJobsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("jobs").select("*").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllApplicationsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("job_applications")
    .select("*, jobs(title)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllLeadsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("leads").select("*").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllContactSubmissionsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("contact_submissions").select("*").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllTicketsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("support_tickets")
    .select("*, businesses(business_name)")
    .order("updated_at", { ascending: false });
  return data ?? [];
}

export async function getAllInvoicesAdmin() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invoices")
    .select("*, businesses(business_name), invoice_items(*)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAllPaymentsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("*, businesses(business_name)")
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getMediaLibrary() {
  const supabase = await createClient();
  const { data } = await supabase.from("media").select("*").order("created_at", { ascending: false });
  return data ?? [];
}

export async function getAuditLogs() {
  const supabase = await createClient();
  const { data } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(200);
  return data ?? [];
}

export async function getSiteSettingsAdmin() {
  const supabase = await createClient();
  const { data } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  return data;
}
