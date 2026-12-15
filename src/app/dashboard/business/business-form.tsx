"use client";

import * as React from "react";
import { toast } from "sonner";
import { Input, Label, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Card, Avatar } from "@/components/ui/primitives";
import type { Business } from "@/types/database";
import { updateBusiness } from "./actions";

export function BusinessForm({ business }: { business: Business }) {
  const [submitting, setSubmitting] = React.useState(false);
  const [logoPreview, setLogoPreview] = React.useState<string | null>(business.logo_url);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await updateBusiness(business.id, formData);
    setSubmitting(false);
    if (result.success) {
      toast.success("Business profile updated.");
    } else {
      toast.error(result.error ?? "Couldn't save changes.");
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Card>
        <div className="flex items-center gap-4">
          <Avatar name={business.business_name} src={logoPreview} size={64} />
          <div>
            <Label htmlFor="logo">Business logo</Label>
            <Input
              id="logo"
              name="logo"
              type="file"
              accept="image/*"
              className="max-w-xs"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) setLogoPreview(URL.createObjectURL(file));
              }}
            />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Business information</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="business_name">Business name</Label>
            <Input id="business_name" name="business_name" defaultValue={business.business_name} required />
          </div>
          <div>
            <Label htmlFor="category">Category</Label>
            <Input id="category" name="category" defaultValue={business.category ?? ""} />
          </div>
          <div>
            <Label htmlFor="website">Website</Label>
            <Input id="website" name="website" defaultValue={business.website ?? ""} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" defaultValue={business.phone ?? ""} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" defaultValue={business.email ?? ""} />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" defaultValue={business.address ?? ""} />
          </div>
        </div>
        <div className="mt-4">
          <Label htmlFor="description">Description</Label>
          <Textarea id="description" name="description" defaultValue={business.description ?? ""} rows={3} />
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Social links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="social_facebook">Facebook</Label>
            <Input id="social_facebook" name="social_facebook" defaultValue={business.social_links?.facebook ?? ""} />
          </div>
          <div>
            <Label htmlFor="social_instagram">Instagram</Label>
            <Input id="social_instagram" name="social_instagram" defaultValue={business.social_links?.instagram ?? ""} />
          </div>
          <div>
            <Label htmlFor="social_linkedin">LinkedIn</Label>
            <Input id="social_linkedin" name="social_linkedin" defaultValue={business.social_links?.linkedin ?? ""} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Audience & targeting</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="target_audience">Target audience</Label>
            <Textarea id="target_audience" name="target_audience" defaultValue={business.target_audience ?? ""} rows={3} />
          </div>
          <div>
            <Label htmlFor="target_location">Target location</Label>
            <Textarea id="target_location" name="target_location" defaultValue={business.target_location ?? ""} rows={3} />
          </div>
        </div>
      </Card>

      <Button type="submit" loading={submitting}>
        Save changes
      </Button>
    </form>
  );
}
