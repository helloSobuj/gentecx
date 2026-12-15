import { redirect } from "next/navigation";
import { requireSession } from "@/lib/supabase/auth-helpers";
import { getActiveServices } from "@/lib/data/public";
import { OnboardingWizard } from "./onboarding-wizard";

export default async function OnboardingPage() {
  const ctx = await requireSession();

  if (ctx.role !== "client") redirect("/admin");
  if (ctx.business?.onboarding_completed) redirect("/dashboard");

  const services = await getActiveServices();

  return (
    <OnboardingWizard
      availableServices={services.map((s) => s.name)}
      initialStep={ctx.business?.onboarding_step ?? 1}
      defaults={{
        business_name: ctx.business?.business_name ?? ctx.profile?.company_name ?? "",
        category: ctx.business?.category ?? ctx.profile?.business_type ?? "",
        website: ctx.business?.website ?? ctx.profile?.website ?? "",
        phone: ctx.business?.phone ?? ctx.profile?.phone ?? "",
        email: ctx.business?.email ?? ctx.email ?? "",
      }}
    />
  );
}
