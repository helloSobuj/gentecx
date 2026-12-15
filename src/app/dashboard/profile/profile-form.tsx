"use client";

import * as React from "react";
import { toast } from "sonner";
import { Input, Label } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Avatar } from "@/components/ui/primitives";
import type { Profile } from "@/types/database";
import { updateProfile } from "./actions";

export function ProfileForm({ profile, email }: { profile: Profile; email: string | null }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(profile.avatar_url);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await updateProfile(formData);
    setSubmitting(false);
    if (result.success) {
      toast.success("Profile updated.");
    } else {
      toast.error(result.error ?? "Couldn't save changes.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-6">
      <div className="flex items-center gap-4">
        <Avatar name={profile.full_name} src={avatarPreview} size={64} />
        <div>
          <Label htmlFor="avatar">Profile photo</Label>
          <Input
            id="avatar"
            name="avatar"
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setAvatarPreview(URL.createObjectURL(file));
            }}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="full_name">Full name</Label>
        <Input id="full_name" name="full_name" defaultValue={profile.full_name} required />
      </div>
      <div>
        <Label>Email</Label>
        <Input value={email ?? ""} disabled />
      </div>
      <div>
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" defaultValue={profile.phone ?? ""} />
      </div>
      <Button type="submit" loading={submitting}>
        Save changes
      </Button>
    </form>
  );
}
