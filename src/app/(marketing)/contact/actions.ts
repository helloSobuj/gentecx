"use server";

import { createClient } from "@/lib/supabase/server";
import { contactFormSchema } from "@/lib/validations/contact";

export interface ContactResult {
  success: boolean;
  error?: string;
}

export async function submitContactForm(formData: FormData): Promise<ContactResult> {
  const raw = {
    name: formData.get("name")?.toString() ?? "",
    email: formData.get("email")?.toString() ?? "",
    phone: formData.get("phone")?.toString() ?? "",
    company: formData.get("company")?.toString() ?? "",
    serviceInterested: formData.get("serviceInterested")?.toString() ?? "",
    budget: formData.get("budget")?.toString() ?? "",
    message: formData.get("message")?.toString() ?? "",
  };

  const parsed = contactFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Please check the form and try again." };
  }

  const supabase = await createClient();
  const { data } = parsed;

  const [{ error: contactError }, { error: leadError }] = await Promise.all([
    supabase.from("contact_submissions").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      company: data.company || null,
      service_interested: data.serviceInterested || null,
      budget: data.budget || null,
      message: data.message,
    }),
    supabase.from("leads").insert({
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      company: data.company || null,
      service_interested: data.serviceInterested || null,
      budget: data.budget || null,
      message: data.message,
      source: "contact_form",
    }),
  ]);

  if (contactError || leadError) {
    console.error("contact form submission failed", contactError, leadError);
    return { success: false, error: "We couldn't send your message. Please try again or email us directly." };
  }

  return { success: true };
}
