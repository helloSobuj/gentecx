import type { Metadata } from "next";

export const metadata: Metadata = { title: "Cookie Policy" };

export default function CookiesPage() {
  return (
    <article className="prose prose-neutral mx-auto max-w-3xl px-6 py-16 dark:prose-invert lg:px-8 lg:py-24">
      <h1>Cookie Policy</h1>
      <p>Last updated: 2026</p>
      <p>
        Gentecx uses essential cookies to keep you signed in to the client and admin dashboards. If analytics IDs
        (Google Analytics, Meta Pixel) are configured in Admin → Settings, additional cookies may be set to measure
        site performance and campaign effectiveness.
      </p>
      <h2>Managing cookies</h2>
      <p>
        You can control or delete cookies through your browser settings. Disabling essential cookies will prevent
        you from staying logged in to the client dashboard.
      </p>
    </article>
  );
}
