import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Users,
  Target,
  Layers,
  Package as PackageIcon,
  FolderKanban,
  FileBarChart,
  CreditCard,
  Receipt,
  UsersRound,
  Quote,
  Newspaper,
  BookMarked,
  Briefcase,
  Inbox,
  LifeBuoy,
  Image as ImageIcon,
  Settings,
  ScrollText,
} from "lucide-react";

export interface DashboardNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const adminNav: DashboardNavItem[] = [
  { title: "Overview", href: "/admin", icon: LayoutDashboard },
  { title: "Clients", href: "/admin/clients", icon: Users },
  { title: "Leads", href: "/admin/leads", icon: Target },
  { title: "Services", href: "/admin/services", icon: Layers },
  { title: "Packages", href: "/admin/packages", icon: PackageIcon },
  { title: "Projects", href: "/admin/projects", icon: FolderKanban },
  { title: "Reports", href: "/admin/reports", icon: FileBarChart },
  { title: "Payments", href: "/admin/payments", icon: CreditCard },
  { title: "Invoices", href: "/admin/invoices", icon: Receipt },
  { title: "Team", href: "/admin/team", icon: UsersRound },
  { title: "Testimonials", href: "/admin/testimonials", icon: Quote },
  { title: "Blog", href: "/admin/blog", icon: Newspaper },
  { title: "Case Studies", href: "/admin/case-studies", icon: BookMarked },
  { title: "Careers", href: "/admin/careers", icon: Briefcase },
  { title: "Job Applications", href: "/admin/applications", icon: Inbox },
  { title: "Contact Messages", href: "/admin/contact-messages", icon: Inbox },
  { title: "Support Tickets", href: "/admin/tickets", icon: LifeBuoy },
  { title: "Media Library", href: "/admin/media", icon: ImageIcon },
  { title: "Settings", href: "/admin/settings", icon: Settings },
  { title: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
];
