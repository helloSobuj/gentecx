import { getSiteSettingsAdmin } from "@/lib/data/admin";
import { SettingsForm } from "./settings-form";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettingsAdmin();

  if (!settings) {
    return <p className="text-sm text-[var(--muted)]">Settings row not found. Run the seed migration to initialize it.</p>;
  }

  return (
    <div>
      <h1 className="mb-6 font-display text-2xl font-bold text-[var(--fg)]">Settings</h1>
      <SettingsForm settings={settings} />
    </div>
  );
}
