import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms & Conditions" };

export default function TermsPage() {
  return (
    <article className="prose prose-neutral mx-auto max-w-3xl px-6 py-16 dark:prose-invert lg:px-8 lg:py-24">
      <h1>Terms &amp; Conditions</h1>
      <p>Last updated: 2026</p>
      <p>
        By accessing or using the Gentecx website or client platform, you agree to these terms. If you do not
        agree, please do not use our services.
      </p>
      <h2>Services</h2>
      <p>
        Specific service scope, deliverables, pricing and duration for client engagements are defined in a
        separate signed agreement or package selection and take precedence over general statements on this site.
      </p>
      <h2>Client accounts</h2>
      <p>
        You are responsible for maintaining the confidentiality of your account credentials and for all activity
        under your account.
      </p>
      <h2>Payments</h2>
      <p>
        Invoices are due on the dates specified. Late payments may result in paused services as outlined in your
        service agreement.
      </p>
      <h2>Limitation of liability</h2>
      <p>
        Gentecx is not liable for indirect, incidental, or consequential damages arising from use of our services
        or platform, to the maximum extent permitted by law.
      </p>
      <h2>Contact</h2>
      <p>Questions about these terms can be sent to contact.gentecx@gmail.com.</p>
    </article>
  );
}
