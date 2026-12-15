import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Building2,
  Package as PackageIcon,
  Layers,
  FolderKanban,
  FileBarChart,
  CreditCard,
  Receipt,
  FileText,
  KeyRound,
  MessageSquare,
  Bell,
  UserCog,
  ShieldCheck,
} from "lucide-react";

export interface DashboardNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
}

export const clientNav: DashboardNavItem[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "My Business", href: "/dashboard/business", icon: Building2 },
  { title: "My Package", href: "/dashboard/package", icon: PackageIcon },
  { title: "My Services", href: "/dashboard/services", icon: Layers },
  { title: "Projects", href: "/dashboard/projects", icon: FolderKanban },
  { title: "Work Reports", href: "/dashboard/reports", icon: FileBarChart },
  { title: "Payments", href: "/dashboard/payments", icon: CreditCard },
  { title: "Invoices", href: "/dashboard/invoices", icon: Receipt },
  { title: "Documents", href: "/dashboard/documents", icon: FileText },
  { title: "Credentials Vault", href: "/dashboard/vault", icon: KeyRound },
  { title: "Messages", href: "/dashboard/messages", icon: MessageSquare },
  { title: "Notifications", href: "/dashboard/notifications", icon: Bell },
  { title: "Profile Settings", href: "/dashboard/profile", icon: UserCog },
  { title: "Security", href: "/dashboard/security", icon: ShieldCheck },
];
