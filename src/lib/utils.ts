import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(
  amount: number | null | undefined,
  currency = process.env.NEXT_PUBLIC_CURRENCY || "USD"
) {
  if (amount === null || amount === undefined) return "—";
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency, maximumFractionDigits: 2 }).format(Number(amount));
  } catch {
    return `${currency} ${Number(amount).toLocaleString("en-US")}`;
  }
}

export function formatDate(date: string | Date | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "short", day: "numeric" }).format(
    new Date(date)
  );
}

export function formatMonth(date: string | Date | null | undefined) {
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long" }).format(new Date(date));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function statusTone(status: string): "success" | "warning" | "danger" | "neutral" | "info" {
  const s = status.toLowerCase();
  if (["active", "paid", "published", "completed", "resolved", "selected", "won"].includes(s)) return "success";
  if (["pending", "in_progress", "review", "screening", "waiting_for_client", "proposal", "shortlisted"].includes(s)) return "info";
  if (["overdue", "rejected", "cancelled", "on_hold", "lost", "closed"].includes(s)) return "danger";
  if (["draft", "planning", "new", "open"].includes(s)) return "warning";
  return "neutral";
}
