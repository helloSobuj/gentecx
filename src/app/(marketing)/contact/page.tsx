import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "./contact-form";
import { getActiveServices, getSiteSettings } from "@/lib/data/public";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with Gentecx to start your next digital marketing project.",
};

const faqs = [
  { q: "How quickly can we get started?", a: "Most engagements kick off within one to two weeks of signing, once onboarding and access are complete." },
  { q: "Do you require long-term contracts?", a: "Packages typically run on 3-, 6- or 12-month minimums depending on scope, outlined clearly before you sign anything." },
  { q: "Can you work with an in-house marketing team?", a: "Yes — we regularly work alongside internal teams, either leading specific channels or supporting broader strategy." },
];

export default async function ContactPage() {
  const [services, settings] = await Promise.all([getActiveServices(), getSiteSettings()]);
  const phone = settings?.phone ?? siteConfig.contact.phone;
  const email = settings?.email ?? siteConfig.contact.email;
  const address = settings?.address ?? siteConfig.contact.address;

  return (
    <section className="mx-auto grid max-w-7xl gap-16 px-6 py-16 lg:grid-cols-[1fr_1.1fr] lg:px-8 lg:py-24">
      <div>
        <p className="mb-4 text-sm font-semibold text-[var(--color-magenta)]">Contact</p>
        <h1 className="font-display text-4xl font-bold tracking-tight text-[var(--fg)] sm:text-5xl">
          Let's build your growth story.
        </h1>
        <p className="mt-6 text-lg text-[var(--muted)]">
          Tell us about your business and goals — we'll follow up within one business day with next steps.
        </p>

        <div className="mt-10 space-y-4">
          <a href={`tel:${phone.replace(/\s/g, "")}`} className="flex items-center gap-3 text-sm text-[var(--fg)] hover:text-[var(--color-magenta)]">
            <Phone className="size-5 text-[var(--color-magenta)]" /> {phone}
          </a>
          <a href={`mailto:${email}`} className="flex items-center gap-3 text-sm text-[var(--fg)] hover:text-[var(--color-magenta)]">
            <Mail className="size-5 text-[var(--color-magenta)]" /> {email}
          </a>
          <a
            href={`https://wa.me/${phone.replace(/[^0-9]/g, "")}`}
            className="flex items-center gap-3 text-sm text-[var(--fg)] hover:text-[var(--color-magenta)]"
          >
            <MessageCircle className="size-5 text-[var(--color-magenta)]" /> Chat on WhatsApp
          </a>
          <div className="flex items-start gap-3 text-sm text-[var(--fg)]">
            <MapPin className="mt-0.5 size-5 shrink-0 text-[var(--color-magenta)]" /> {address}
          </div>
        </div>

        <div className="mt-8 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)]">
          <iframe
            title="Gentecx office location"
            src={
              settings?.google_map_embed ||
              "https://www.google.com/maps?q=Mohammadpur,Dhaka,Bangladesh&output=embed"
            }
            width="100%"
            height="220"
            loading="lazy"
            className="border-0"
          />
        </div>

        <div className="mt-10">
          <h2 className="font-display text-lg font-semibold text-[var(--fg)]">Frequently asked questions</h2>
          <div className="mt-4 space-y-4">
            {faqs.map((faq) => (
              <details key={faq.q} className="group rounded-lg border border-[var(--border)] p-4">
                <summary className="cursor-pointer text-sm font-medium text-[var(--fg)]">{faq.q}</summary>
                <p className="mt-2 text-sm text-[var(--muted)]">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>

      <ContactForm services={services.map((s) => ({ slug: s.slug, name: s.name }))} />
    </section>
  );
}
