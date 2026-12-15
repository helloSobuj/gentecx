"use client";

import * as React from "react";
import { toast } from "sonner";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/form-fields";
import { submitJobApplication } from "./actions";

export function JobApplicationForm({ jobId }: { jobId: string }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const formRef = React.useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await submitJobApplication(jobId, formData);
    setSubmitting(false);

    if (result.success) {
      setSubmitted(true);
      formRef.current?.reset();
    } else {
      toast.error(result.error ?? "Something went wrong. Please try again.");
    }
  }

  if (submitted) {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <h3 className="font-display text-lg font-semibold text-[var(--fg)]">Application received</h3>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Thanks for applying to Gentecx. Our hiring team will review your application and reach out if there's a fit.
        </p>
      </div>
    );
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" name="fullName" required />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" name="email" type="email" required />
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" name="phone" required />
        </div>
        <div>
          <Label htmlFor="currentLocation">Current location</Label>
          <Input id="currentLocation" name="currentLocation" required />
        </div>
        <div>
          <Label htmlFor="linkedinUrl">LinkedIn (optional)</Label>
          <Input id="linkedinUrl" name="linkedinUrl" type="url" placeholder="https://linkedin.com/in/..." />
        </div>
        <div>
          <Label htmlFor="portfolioUrl">Portfolio (optional)</Label>
          <Input id="portfolioUrl" name="portfolioUrl" type="url" placeholder="https://..." />
        </div>
        <div>
          <Label htmlFor="expectedSalary">Expected salary (optional)</Label>
          <Input id="expectedSalary" name="expectedSalary" type="number" min={0} />
        </div>
        <div>
          <Label htmlFor="yearsExperience">Years of experience</Label>
          <Input id="yearsExperience" name="yearsExperience" type="number" min={0} step={0.5} />
        </div>
      </div>

      <div>
        <Label htmlFor="coverLetter">Cover letter (optional)</Label>
        <Textarea id="coverLetter" name="coverLetter" rows={4} />
      </div>

      <div>
        <Label htmlFor="resume">Resume / CV</Label>
        <label
          htmlFor="resume"
          className="flex cursor-pointer items-center gap-3 rounded-lg border border-dashed border-[var(--border)] px-4 py-3 text-sm text-[var(--muted)] hover:border-[var(--color-magenta)]"
        >
          <Upload className="size-4" />
          {fileName ?? "PDF or Word, up to 10MB"}
        </label>
        <input
          id="resume"
          name="resume"
          type="file"
          accept=".pdf,.doc,.docx"
          required
          className="sr-only"
          onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        />
      </div>

      <Button type="submit" loading={submitting} className="w-full sm:w-auto">
        Submit application
      </Button>
    </form>
  );
}
