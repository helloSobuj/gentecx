import { getAllApplicationsAdmin } from "@/lib/data/admin";
import { requireStaff } from "@/lib/supabase/auth-helpers";
import { createClient } from "@/lib/supabase/server";
import { ApplicationsAdminClient } from "./applications-admin-client";

/** Extracts the object path inside the private "resumes" bucket from a stored URL or path. */
function resumePath(stored: string | null | undefined): string | null {
  if (!stored) return null;
  const marker = "/resumes/";
  const i = stored.indexOf(marker);
  if (i >= 0) return decodeURIComponent(stored.slice(i + marker.length).split("?")[0]);
  return /^https?:\/\//.test(stored) ? null : stored;
}

export default async function AdminApplicationsPage() {
  await requireStaff();
  const applications = await getAllApplicationsAdmin();

  // The resumes bucket is private, so a plain public URL returns an error.
  // Generate short-lived signed links (1 hour) that only staff ever see.
  const supabase = await createClient();
  const paths = applications.map((a) => resumePath(a.resume_url)).filter((p): p is string => !!p);
  const signed = new Map<string, string>();
  if (paths.length) {
    try {
      const { data } = await supabase.storage.from("resumes").createSignedUrls(paths, 60 * 60);
      (data ?? []).forEach((d) => {
        if (d.path && d.signedUrl) signed.set(d.path, d.signedUrl);
      });
    } catch (err) {
      console.error("could not sign resume links", err);
    }
  }

  const withLinks = applications.map((a) => {
    const path = resumePath(a.resume_url);
    return { ...a, resume_url: (path && signed.get(path)) || a.resume_url };
  });

  return <ApplicationsAdminClient applications={withLinks} />;
}
