"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check } from "lucide-react";
import { Input, Label, Select, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { saveOnboardingStep, completeOnboarding } from "./actions";

const steps = [
  "Business Information",
  "Website & Social",
  "Contact & Logo",
  "Goals & Services",
  "Audience & Location",
  "Review & Submit",
];

const categories = ["E-commerce", "SaaS / Technology", "Healthcare", "Real Estate", "Hospitality", "Finance", "Education", "Other"];

export function OnboardingWizard({
  availableServices,
  initialStep = 1,
  defaults = {},
}: {
  availableServices: string[];
  initialStep?: number;
  defaults?: Partial<Record<"business_name" | "category" | "website" | "phone" | "email", string>>;
}) {
  const router = useRouter();
  const [step, setStep] = React.useState(Math.min(Math.max(initialStep, 1), steps.length));
  const [submitting, setSubmitting] = React.useState(false);
  const formRef = React.useRef<HTMLFormElement>(null);

  const progress = Math.round((step / steps.length) * 100);

  async function goNext() {
    if (!formRef.current) return;
    setSubmitting(true);
    const formData = new FormData(formRef.current);
    let result;
    try {
      result = await saveOnboardingStep(step, formData);
    } catch {
      result = { success: false, error: "Network error — please try again." };
    }
    setSubmitting(false);

    if (!result.success) {
      toast.error(result.error ?? "Couldn't save this step.");
      return;
    }

    if (step < steps.length) {
      setStep((s) => s + 1);
    } else {
      const finish = await completeOnboarding();
      if (finish.success) {
        toast.success("Welcome to Gentecx!");
        router.replace("/dashboard");
        router.refresh();
      } else {
        toast.error(finish.error ?? "Couldn't complete onboarding.");
      }
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      <div className="mb-2 flex justify-between text-sm text-[var(--muted)]">
        <span>
          Step {step} of {steps.length}
        </span>
        <span>{progress}% complete</span>
      </div>
      <div className="mb-10 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div className="h-full brand-gradient transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">{steps[step - 1]}</h1>

      <form ref={formRef} className="mt-8 space-y-5">
        {step === 1 && (
          <>
            <div>
              <Label htmlFor="business_name">Business name</Label>
              <Input id="business_name" name="business_name" defaultValue={defaults.business_name} required />
            </div>
            <div>
              <Label htmlFor="category">Business category</Label>
              <Select id="category" name="category" defaultValue={defaults.category}>
                <option value="">Select one</option>
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="description">Tell us about your business</Label>
              <Textarea id="description" name="description" rows={4} />
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <div>
              <Label htmlFor="website">Website (optional)</Label>
              <Input id="website" name="website" defaultValue={defaults.website} placeholder="https://" />
            </div>
            <div>
              <Label htmlFor="social_facebook">Facebook</Label>
              <Input id="social_facebook" name="social_facebook" placeholder="https://facebook.com/..." />
            </div>
            <div>
              <Label htmlFor="social_instagram">Instagram</Label>
              <Input id="social_instagram" name="social_instagram" placeholder="https://instagram.com/..." />
            </div>
            <div>
              <Label htmlFor="social_linkedin">LinkedIn</Label>
              <Input id="social_linkedin" name="social_linkedin" placeholder="https://linkedin.com/company/..." />
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <Label htmlFor="phone">Business phone</Label>
              <Input id="phone" name="phone" defaultValue={defaults.phone} />
            </div>
            <div>
              <Label htmlFor="email">Business email</Label>
              <Input id="email" name="email" defaultValue={defaults.email} type="email" />
            </div>
            <div>
              <Label htmlFor="address">Business address</Label>
              <Input id="address" name="address" />
            </div>
            <div>
              <Label htmlFor="logo">Business logo (optional)</Label>
              <Input id="logo" name="logo" type="file" accept="image/*" />
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <div>
              <Label htmlFor="goals">What are your main business goals?</Label>
              <Textarea id="goals" name="goals" rows={3} placeholder="e.g. increase online sales, build brand awareness..." />
            </div>
            <div>
              <Label>Which services are you interested in?</Label>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {availableServices.map((service) => (
                  <label
                    key={service}
                    className="flex items-center gap-2 rounded-lg border border-[var(--border)] px-3 py-2 text-sm has-[:checked]:border-[var(--color-magenta)] has-[:checked]:bg-[var(--color-soft-pink)]/40"
                  >
                    <input type="checkbox" name="interested_services" value={service} className="accent-[var(--color-magenta)]" />
                    {service}
                  </label>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <div>
              <Label htmlFor="target_audience">Who is your target audience?</Label>
              <Textarea id="target_audience" name="target_audience" rows={3} />
            </div>
            <div>
              <Label htmlFor="target_location">Target location(s)</Label>
              <Input id="target_location" name="target_location" placeholder="e.g. Dhaka, Bangladesh" />
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <div>
              <Label htmlFor="additional_notes">Anything else we should know?</Label>
              <Textarea id="additional_notes" name="additional_notes" rows={4} />
            </div>
            <div className="flex items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4">
              <Check className="mt-0.5 size-5 shrink-0 text-[var(--color-magenta)]" />
              <p className="text-sm text-[var(--muted)]">
                You're all set. Submitting will send your onboarding details to your Gentecx account manager, who
                will follow up shortly.
              </p>
            </div>
          </>
        )}
      </form>

      <div className="mt-10 flex justify-between">
        <Button
          type="button"
          variant="outline"
          onClick={() => setStep((s) => Math.max(1, s - 1))}
          className={cn(step === 1 && "invisible")}
        >
          Back
        </Button>
        <Button type="button" onClick={goNext} loading={submitting}>
          {step === steps.length ? "Complete setup" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
