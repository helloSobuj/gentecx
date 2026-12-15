import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { footerNav, siteConfig } from "@/config/site";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] bg-[var(--bg)]">
      <div className="mx-auto max-w-7xl px-6 py-16 lg:px-8">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-6">
          <div className="col-span-2">
            <Logo />
            <p className="mt-4 max-w-xs text-sm text-[var(--muted)]">{siteConfig.tagline}</p>
            <div className="mt-6 flex items-center gap-3">
              <a href={siteConfig.social.facebook} aria-label="Facebook" className="text-[var(--muted)] hover:text-[var(--color-magenta)]">
                <Facebook className="size-5" />
              </a>
              <a href={siteConfig.social.instagram} aria-label="Instagram" className="text-[var(--muted)] hover:text-[var(--color-magenta)]">
                <Instagram className="size-5" />
              </a>
              <a href={siteConfig.social.linkedin} aria-label="LinkedIn" className="text-[var(--muted)] hover:text-[var(--color-magenta)]">
                <Linkedin className="size-5" />
              </a>
            </div>
          </div>

          <FooterColumn title="Company" links={footerNav.company} />
          <FooterColumn title="Resources" links={footerNav.resources} />
          <FooterColumn title="Legal" links={footerNav.legal} />

          <div>
            <p className="mb-3 text-sm font-semibold text-[var(--fg)]">Get in touch</p>
            <ul className="space-y-3 text-sm text-[var(--muted)]">
              <li className="flex items-start gap-2">
                <Phone className="mt-0.5 size-4 shrink-0" />
                <a href={`tel:${siteConfig.contact.phone.replace(/\s/g, "")}`} className="hover:text-[var(--fg)]">
                  {siteConfig.contact.phone}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <Mail className="mt-0.5 size-4 shrink-0" />
                <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-[var(--fg)]">
                  {siteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>{siteConfig.contact.address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[var(--border)] pt-8 text-xs text-[var(--muted)] md:flex-row">
          <p>© {year} Gentecx. All Rights Reserved.</p>
          <p>Growing | Innovation | Solution</p>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, links }: { title: string; links: readonly { title: string; href: string }[] }) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-[var(--fg)]">{title}</p>
      <ul className="space-y-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-[var(--muted)] hover:text-[var(--fg)]">
              {link.title}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
