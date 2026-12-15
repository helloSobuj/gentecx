"use client";

import * as React from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { forgotPasswordSchema } from "@/lib/validations/auth";
import { Input, Label, FieldError } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { forgotPasswordAction } from "../actions";

type FormValues = { email: string };

export default function ForgotPasswordPage() {
  const [sent, setSent] = React.useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(values: FormValues) {
    const formData = new FormData();
    formData.set("email", values.email);
    const result = await forgotPasswordAction(formData);
    if (result.success) {
      setSent(true);
    } else {
      toast.error(result.error ?? "Something went wrong.");
    }
  }

  if (sent) {
    return (
      <Card className="text-center">
        <h1 className="font-display text-xl font-bold text-[var(--fg)]">Check your email</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          If an account exists for that email, we've sent a link to reset your password.
        </p>
        <Button href="/auth/login" variant="outline" className="mt-6">
          Back to login
        </Button>
      </Card>
    );
  }

  return (
    <Card>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Reset your password</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Enter your email and we'll send you a reset link.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Send reset link
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        <Link href="/auth/login" className="font-medium text-[var(--color-magenta)]">
          Back to login
        </Link>
      </p>
    </Card>
  );
}
