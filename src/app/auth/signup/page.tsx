"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { signupSchema, type SignupInput } from "@/lib/validations/auth";
import { Input, Label, Select, FieldError } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { signupAction } from "../actions";

const businessTypes = [
  "E-commerce",
  "SaaS / Technology",
  "Healthcare",
  "Real Estate",
  "Hospitality",
  "Finance",
  "Education",
  "Other",
];

export default function SignupPage() {
  const router = useRouter();
  const [submitted, setSubmitted] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupInput>({ resolver: zodResolver(signupSchema) });

  async function onSubmit(values: SignupInput) {
    const formData = new FormData();
    Object.entries(values).forEach(([key, value]) => formData.set(key, String(value ?? "")));

    try {
      const result = await signupAction(formData);
      if (!result.success) {
        toast.error(result.error ?? "Couldn't create your account.");
      } else if (result.redirectTo) {
        // Email confirmation is off -> the user is already signed in.
        toast.success("Account created! Let's set up your business.");
        router.replace(result.redirectTo);
        router.refresh();
      } else {
        setSubmitted(true);
      }
    } catch {
      toast.error("Network error — please check your connection and try again.");
    }
  }

  if (submitted) {
    return (
      <Card className="text-center">
        <h1 className="font-display text-xl font-bold text-[var(--fg)]">Check your email</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          We've sent a confirmation link to your inbox. Click it to activate your account, then log in to start
          onboarding.
        </p>
        <Button href="/auth/login" variant="outline" className="mt-6">
          Back to login
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Create your account</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Start your Gentecx client dashboard in a few minutes.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="fullName">Full name</Label>
          <Input id="fullName" {...register("fullName")} />
          <FieldError message={errors.fullName?.message} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" {...register("email")} />
            <FieldError message={errors.email?.message} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" {...register("phone")} />
            <FieldError message={errors.phone?.message} />
          </div>
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" {...register("password")} />
          <FieldError message={errors.password?.message} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="companyName">Company name</Label>
            <Input id="companyName" {...register("companyName")} />
            <FieldError message={errors.companyName?.message} />
          </div>
          <div>
            <Label htmlFor="businessType">Business type</Label>
            <Select id="businessType" {...register("businessType")}>
              <option value="">Select one</option>
              {businessTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </Select>
            <FieldError message={errors.businessType?.message} />
          </div>
        </div>
        <div>
          <Label htmlFor="website">Website (optional)</Label>
          <Input id="website" placeholder="https://" {...register("website")} />
          <FieldError message={errors.website?.message} />
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-medium text-[var(--color-magenta)]">
          Log in
        </Link>
      </p>
    </Card>
  );
}
