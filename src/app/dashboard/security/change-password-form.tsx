"use client";

import * as React from "react";
import { toast } from "sonner";
import { Input, Label, FieldError } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { changePasswordAction } from "@/app/auth/actions";

export function ChangePasswordForm() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    if (formData.get("password") !== formData.get("confirmPassword")) {
      setError("Passwords don't match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await changePasswordAction(formData);
      if (result.success) {
        toast.success("Password updated.");
        formRef.current?.reset();
      } else {
        toast.error(result.error ?? "Couldn't update password.");
      }
    } catch {
      toast.error("Network error — please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="currentPassword">Current password</Label>
        <Input id="currentPassword" name="currentPassword" type="password" autoComplete="current-password" required />
      </div>
      <div>
        <Label htmlFor="password">New password</Label>
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </div>
      <div>
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required minLength={8} />
        <FieldError message={error ?? undefined} />
      </div>
      <Button type="submit" loading={submitting}>
        Update password
      </Button>
    </form>
  );
}
