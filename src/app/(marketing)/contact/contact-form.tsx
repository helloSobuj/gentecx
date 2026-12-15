"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { contactFormSchema, type ContactFormInput } from "@/lib/validations/contact";
import { Input, Label, Select, Textarea, FieldError } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { submitContactForm } from "./actions";

export function ContactForm({ services }: { services: { slug: string; name: string }[] }) {
  const [submitted, setSubmitted] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ContactFormInput>({ resolver: zodResolver(contactFormSchema) });

  async function onSubmit(values: ContactFormInput) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.set(key, value ?? ""));

    const result = await submitContactForm(formData);
    if (result.success) {
      setSubmitted(true);
      reset();
    } else {
      toast.error(result.error ?? "Something went wrong. Please try again.");
    }
  }

  if (submitted) {
    return (
      <div className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
        <h3 className="font-display text-lg font-semibold text-[var(--fg)]">Message sent</h3>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Thanks for reaching out — we'll get back to you within one business day.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="name">Name</Label>
          <Input id="name" {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <Label htmlFor="phone">Phone (optional)</Label>
          <Input id="phone" {...register("phone")} />
        </div>
        <div>
          <Label htmlFor="company">Company (optional)</Label>
          <Input id="company" {...register("company")} />
        </div>
        <div>
          <Label htmlFor="serviceInterested">Service interested in</Label>
          <Select id="serviceInterested" {...register("serviceInterested")}>
            <option value="">Select a service</option>
            {services.map((s) => (
              <option key={s.slug} value={s.name}>
                {s.name}
              </option>
            ))}
            <option value="Other">Other / Not sure yet</option>
          </Select>
        </div>
        <div>
          <Label htmlFor="budget">Monthly budget (optional)</Label>
          <Select id="budget" {...register("budget")}>
            <option value="">Select a range</option>
            <option value="Under $500">Under $500</option>
            <option value="$500 - $1,500">$500 – $1,500</option>
            <option value="$1,500 - $5,000">$1,500 – $5,000</option>
            <option value="$5,000+">$5,000+</option>
          </Select>
        </div>
      </div>

      <div>
        <Label htmlFor="message">Message</Label>
        <Textarea id="message" rows={5} {...register("message")} />
        <FieldError message={errors.message?.message} />
      </div>

      <Button type="submit" loading={isSubmitting} className="w-full sm:w-auto">
        Send message
      </Button>
    </form>
  );
}
