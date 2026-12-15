// Hand-written types matching supabase/migrations/*.sql.
// If you prefer generated types, run:
//   npx supabase gen types typescript --project-id <ref> > src/types/supabase.ts
// and swap the Database import in src/lib/supabase/*.ts.

export type AppRole = "client" | "staff" | "admin";
export type ContentStatus = "draft" | "published" | "scheduled" | "archived";
export type GenericStatus = "active" | "inactive";
export type ClientServiceStatus = "active" | "paused" | "completed" | "cancelled";
export type ProjectStatus = "planning" | "in_progress" | "review" | "completed" | "on_hold";
export type InvoiceStatus = "draft" | "sent" | "paid" | "pending" | "overdue" | "cancelled" | "refunded";
export type PaymentStatus = "paid" | "pending" | "overdue" | "cancelled" | "refunded";
export type PaymentMethod = "bank_transfer" | "card" | "mobile_banking" | "cash" | "other";
export type TicketCategory = "suggestion" | "review" | "comment" | "complaint" | "support_request" | "general";
export type TicketPriority = "low" | "medium" | "high" | "urgent";
export type TicketStatus = "open" | "in_progress" | "waiting_for_client" | "resolved" | "closed";
export type EmploymentType = "full_time" | "part_time" | "internship" | "contract" | "remote" | "hybrid";
export type JobStatus = "draft" | "published" | "closed";
export type ApplicationStage = "applied" | "screening" | "shortlisted" | "interview" | "final_review" | "selected" | "rejected";
export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "negotiation" | "won" | "lost";
export type LeadSource = "contact_form" | "service_inquiry" | "package_inquiry" | "referral" | "other";
export type CredentialAction = "view" | "reveal" | "copy" | "edit" | "delete" | "create";
export type NotificationType =
  | "new_report" | "payment_due" | "invoice_created" | "payment_received" | "project_update"
  | "new_message" | "support_reply" | "package_update" | "announcement";

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  company_name: string | null;
  business_type: string | null;
  website: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  permissions: Record<string, boolean>;
  created_at: string;
}

export interface Business {
  id: string;
  owner_id: string;
  business_name: string;
  logo_url: string | null;
  category: string | null;
  website: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  social_links: Record<string, string>;
  description: string | null;
  target_audience: string | null;
  target_location: string | null;
  brand_info: Record<string, unknown>;
  onboarding_step: number;
  onboarding_completed: boolean;
  account_manager_id: string | null;
  status: GenericStatus;
  created_at: string;
  updated_at: string;
}

export interface ServiceCategory {
  id: string;
  name: string;
  slug: string;
  display_order: number;
}

export interface Service {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  features: string[];
  icon: string | null;
  image_url: string | null;
  starting_price: number | null;
  status: GenericStatus;
  seo_title: string | null;
  seo_description: string | null;
  display_order: number;
  created_at: string;
  updated_at: string;
  service_categories?: ServiceCategory | null;
}

export interface Package {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  monthly_price: number;
  setup_fee: number;
  deliverables: string[];
  duration: string | null;
  revision_policy: string | null;
  featured: boolean;
  status: GenericStatus;
  display_order: number;
  created_at: string;
  updated_at: string;
}

export interface ClientService {
  id: string;
  business_id: string;
  service_id: string;
  status: ClientServiceStatus;
  start_date: string;
  assigned_team_member_id: string | null;
  monthly_fee: number | null;
  deliverables: string[];
  progress: number;
  created_at: string;
  updated_at: string;
  services?: Service;
  team_members?: TeamMember | null;
}

export interface ClientPackage {
  id: string;
  business_id: string;
  package_id: string;
  start_date: string;
  renewal_date: string | null;
  status: string;
  requested_package_id: string | null;
  change_requested_at: string | null;
  created_at: string;
  updated_at: string;
  packages?: Package;
}

export interface Project {
  id: string;
  business_id: string;
  service_id: string | null;
  title: string;
  description: string | null;
  status: ProjectStatus;
  start_date: string | null;
  deadline: string | null;
  budget: number | null;
  progress: number;
  created_at: string;
  updated_at: string;
  services?: Service | null;
}

export interface WorkReport {
  id: string;
  business_id: string;
  project_id: string | null;
  report_month: string;
  campaign_summary: string | null;
  work_completed: string | null;
  tasks_completed: string[];
  next_month_plan: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
  report_metrics?: ReportMetric[];
}

export interface ReportMetric {
  id: string;
  report_id: string;
  metric_key: string;
  metric_label: string;
  metric_value: number | null;
  unit: string | null;
  category: string | null;
  display_order: number;
}

export interface Invoice {
  id: string;
  invoice_number: string;
  business_id: string;
  billing_period_start: string | null;
  billing_period_end: string | null;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  due_date: string | null;
  status: InvoiceStatus;
  notes: string | null;
  created_at: string;
  updated_at: string;
  invoice_items?: InvoiceItem[];
  businesses?: Pick<Business, "business_name">;
}

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  display_order: number;
}

export interface Payment {
  id: string;
  invoice_id: string | null;
  business_id: string;
  amount: number;
  method: PaymentMethod;
  transaction_reference: string | null;
  status: PaymentStatus;
  paid_at: string | null;
  created_at: string;
}

export interface Credential {
  id: string;
  business_id: string;
  name: string;
  platform: string | null;
  username: string | null;
  encrypted_secret: string;
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupportTicket {
  id: string;
  business_id: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  created_by: string | null;
  assigned_to: string | null;
  created_at: string;
  updated_at: string;
  ticket_messages?: TicketMessage[];
  businesses?: Pick<Business, "business_name">;
}

export interface TicketMessage {
  id: string;
  ticket_id: string;
  sender_id: string | null;
  message: string;
  attachment_url: string | null;
  created_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string | null;
  link: string | null;
  read: boolean;
  created_at: string;
}

export interface TeamMember {
  id: string;
  full_name: string;
  designation: string;
  department: string | null;
  bio: string | null;
  photo_url: string | null;
  experience_years: number | null;
  skills: string[];
  social_links: Record<string, string>;
  rating: number | null;
  featured: boolean;
  display_order: number;
  status: GenericStatus;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  company: string | null;
  position: string | null;
  photo_url: string | null;
  review: string;
  rating: number;
  project_service: string | null;
  featured: boolean;
  testimonial_date: string;
  status: GenericStatus;
  created_at: string;
}

export interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  author_id: string | null;
  category_id: string | null;
  status: ContentStatus;
  published_at: string | null;
  reading_time: number | null;
  seo_title: string | null;
  seo_description: string | null;
  featured: boolean;
  created_at: string;
  updated_at: string;
  blog_categories?: BlogCategory | null;
}

export interface CaseStudy {
  id: string;
  client_name: string;
  industry: string | null;
  project_title: string;
  slug: string;
  challenge: string | null;
  strategy: string | null;
  solution: string | null;
  execution: string | null;
  results: string | null;
  metrics: { label: string; value: string }[];
  images: string[];
  services_used: string[];
  testimonial: string | null;
  project_duration: string | null;
  featured: boolean;
  status: ContentStatus;
  created_at: string;
  updated_at: string;
}

export interface Job {
  id: string;
  title: string;
  slug: string;
  department: string;
  location: string;
  employment_type: EmploymentType;
  experience_level: string | null;
  salary_min: number | null;
  salary_max: number | null;
  description: string;
  responsibilities: string[];
  requirements: string[];
  skills: string[];
  benefits: string[];
  deadline: string | null;
  openings: number;
  status: JobStatus;
  created_at: string;
  updated_at: string;
}

export interface JobApplication {
  id: string;
  job_id: string;
  full_name: string;
  email: string;
  phone: string | null;
  current_location: string | null;
  linkedin_url: string | null;
  portfolio_url: string | null;
  cover_letter: string | null;
  resume_url: string;
  expected_salary: number | null;
  years_experience: number | null;
  stage: ApplicationStage;
  internal_notes: string | null;
  created_at: string;
  updated_at: string;
  jobs?: Pick<Job, "title">;
}

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interested: string | null;
  budget: string | null;
  message: string | null;
  source: LeadSource;
  status: LeadStatus;
  assigned_to: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string | null;
  service_interested: string | null;
  budget: string | null;
  message: string;
  handled: boolean;
  created_at: string;
}

export interface MediaItem {
  id: string;
  file_name: string;
  file_type: string | null;
  file_size: number | null;
  storage_path: string;
  url: string;
  uploaded_by: string | null;
  created_at: string;
}

export interface AuditLog {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface SiteSettings {
  id: number;
  company_name: string;
  logo_url: string | null;
  favicon_url: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  social_links: Record<string, string>;
  footer_text: string | null;
  business_hours: Record<string, string>;
  google_map_embed: string | null;
  seo_defaults: Record<string, string>;
  ga4_id: string | null;
  gtm_id: string | null;
  meta_pixel_id: string | null;
  updated_at: string;
}
