"use client";

import * as React from "react";
import { toast } from "sonner";
import { Input, Label, Textarea } from "@/components/ui/form-fields";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import type { SiteSettings } from "@/types/database";
import { updateSiteSettings } from "./actions";

export function SettingsForm({ settings }: { settings: SiteSettings }) {
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const result = await updateSiteSettings(formData);
    setSubmitting(false);
    if (result.success) toast.success("Settings saved.");
    else toast.error(result.error ?? "Couldn't save settings.");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl space-y-6">
      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Company info</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="company_name">Company name</Label>
            <Input id="company_name" name="company_name" defaultValue={settings.company_name} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" defaultValue={settings.phone ?? ""} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" defaultValue={settings.email ?? ""} />
          </div>
          <div>
            <Label htmlFor="address">Address</Label>
            <Input id="address" name="address" defaultValue={settings.address ?? ""} />
          </div>
        </div>
        <div className="mt-4">
          <Label htmlFor="footer_text">Footer tagline</Label>
          <Input id="footer_text" name="footer_text" defaultValue={settings.footer_text ?? ""} />
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Social links</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="social_facebook">Facebook</Label>
            <Input id="social_facebook" name="social_facebook" defaultValue={settings.social_links?.facebook ?? ""} />
          </div>
          <div>
            <Label htmlFor="social_instagram">Instagram</Label>
            <Input id="social_instagram" name="social_instagram" defaultValue={settings.social_links?.instagram ?? ""} />
          </div>
          <div>
            <Label htmlFor="social_linkedin">LinkedIn</Label>
            <Input id="social_linkedin" name="social_linkedin" defaultValue={settings.social_links?.linkedin ?? ""} />
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Map & SEO</h2>
        <div className="mt-4">
          <Label htmlFor="google_map_embed">Google Maps embed URL</Label>
          <Textarea id="google_map_embed" name="google_map_embed" defaultValue={settings.google_map_embed ?? ""} rows={2} />
        </div>
      </Card>

      <Card>
        <h2 className="font-display text-base font-semibold text-[var(--fg)]">Analytics</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="ga4_id">Google Analytics 4 ID</Label>
            <Input id="ga4_id" name="ga4_id" defaultValue={settings.ga4_id ?? ""} placeholder="G-XXXXXXX" />
          </div>
          <div>
            <Label htmlFor="gtm_id">Google Tag Manager ID</Label>
            <Input id="gtm_id" name="gtm_id" defaultValue={settings.gtm_id ?? ""} placeholder="GTM-XXXXXXX" />
          </div>
          <div>
            <Label htmlFor="meta_pixel_id">Meta Pixel ID</Label>
            <Input id="meta_pixel_id" name="meta_pixel_id" defaultValue={settings.meta_pixel_id ?? ""} />
          </div>
        </div>
      </Card>

      <Button type="submit" loading={submitting}>
        Save settings
      </Button>
    </form>
  );
}
