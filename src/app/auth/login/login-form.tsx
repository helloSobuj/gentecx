"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { loginSchema, type LoginInput } from "@/lib/validations/auth";
import { Input, Label, FieldError } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { loginAction } from "../actions";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  // Surface errors passed back by the proxy / email callback.
  React.useEffect(() => {
    const err = searchParams.get("error");
    if (err === "auth_callback_failed") toast.error("That link is invalid or has expired. Please try again.");
    else if (err === "config") toast.error("The site isn't connected to its database yet. Please contact support.");
  }, [searchParams]);

  async function onSubmit(values: LoginInput) {
    const formData = new FormData();
    formData.set("email", values.email);
    formData.set("password", values.password);
    const requested = searchParams.get("redirect");
    if (requested) formData.set("redirect", requested);

    try {
      const result = await loginAction(formData);
      if (result.success) {
        toast.success("Signed in");
        router.replace(result.redirectTo ?? "/dashboard");
        router.refresh();
      } else {
        toast.error(result.error ?? "Couldn't sign you in.");
      }
    } catch {
      toast.error("Network error — please check your connection and try again.");
    }
  }

  return (
    <Card>
      <h1 className="font-display text-2xl font-bold text-[var(--fg)]">Welcome back</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">Sign in to your Gentecx client dashboard.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link href="/auth/forgot-password" className="text-xs text-[var(--color-magenta)]">
              Forgot password?
            </Link>
          </div>
          <Input id="password" type="password" autoComplete="current-password" {...register("password")} />
          <FieldError message={errors.password?.message} />
        </div>
        <Button type="submit" loading={isSubmitting} className="w-full">
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-[var(--muted)]">
        Don't have an account?{" "}
        <Link href="/auth/signup" className="font-medium text-[var(--color-magenta)]">
          Sign up
        </Link>
      </p>
    </Card>
  );
}
