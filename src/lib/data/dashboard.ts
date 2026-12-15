import { createClient } from "@/lib/supabase/server";
import type {
  ClientPackage,
  ClientService,
  Invoice,
  Payment,
  Project,
  SupportTicket,
  WorkReport,
} from "@/types/database";

export async function getMyClientServices(businessId: string): Promise<ClientService[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("client_services")
    .select("*, services(*), team_members(*)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  return (data as unknown as ClientService[]) ?? [];
}

export async function getMyClientPackage(businessId: string): Promise<ClientPackage | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("client_packages")
    .select("*, packages!client_packages_package_id_fkey(*)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data as unknown as ClientPackage | null;
}

export async function getMyProjects(businessId: string): Promise<Project[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("projects")
    .select("*, services(*)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  return (data as unknown as Project[]) ?? [];
}

export async function getProjectById(businessId: string, projectId: string) {
  const supabase = await createClient();
  const [{ data: project }, { data: files }, { data: comments }] = await Promise.all([
    supabase.from("projects").select("*, services(*)").eq("id", projectId).eq("business_id", businessId).maybeSingle(),
    supabase.from("project_files").select("*").eq("project_id", projectId).order("created_at", { ascending: false }),
    supabase.from("project_comments").select("*").eq("project_id", projectId).order("created_at", { ascending: true }),
  ]);
  return { project: project as unknown as Project | null, files: files ?? [], comments: comments ?? [] };
}

export async function getMyReports(businessId: string): Promise<WorkReport[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("work_reports")
    .select("*, report_metrics(*)")
    .eq("business_id", businessId)
    .order("report_month", { ascending: false });
  return (data as unknown as WorkReport[]) ?? [];
}

export async function getReportById(businessId: string, reportId: string): Promise<WorkReport | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("work_reports")
    .select("*, report_metrics(*)")
    .eq("id", reportId)
    .eq("business_id", businessId)
    .maybeSingle();
  return data as unknown as WorkReport | null;
}

export async function getMyInvoices(businessId: string): Promise<Invoice[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invoices")
    .select("*, invoice_items(*)")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  return (data as unknown as Invoice[]) ?? [];
}

export async function getInvoiceById(businessId: string, invoiceId: string): Promise<Invoice | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("invoices")
    .select("*, invoice_items(*)")
    .eq("id", invoiceId)
    .eq("business_id", businessId)
    .maybeSingle();
  return data as unknown as Invoice | null;
}

export async function getMyPayments(businessId: string): Promise<Payment[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("payments")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  return data ?? [];
}

export async function getMyTickets(businessId: string): Promise<SupportTicket[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("support_tickets")
    .select("*")
    .eq("business_id", businessId)
    .order("updated_at", { ascending: false });
  return data ?? [];
}

export async function getTicketWithMessages(businessId: string, ticketId: string) {
  const supabase = await createClient();
  const [{ data: ticket }, { data: messages }] = await Promise.all([
    supabase.from("support_tickets").select("*").eq("id", ticketId).eq("business_id", businessId).maybeSingle(),
    supabase.from("ticket_messages").select("*").eq("ticket_id", ticketId).order("created_at", { ascending: true }),
  ]);
  return { ticket: ticket as SupportTicket | null, messages: messages ?? [] };
}

export async function getMyCredentials(businessId: string) {
  const supabase = await createClient();
  const { data } = await supabase
    .from("credentials")
    .select("*")
    .eq("business_id", businessId)
    .order("created_at", { ascending: false });
  return data ?? [];
}
