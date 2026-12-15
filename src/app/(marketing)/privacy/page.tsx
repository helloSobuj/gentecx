import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <article className="prose prose-neutral mx-auto max-w-3xl px-6 py-16 dark:prose-invert lg:px-8 lg:py-24">
      <h1>Privacy Policy</h1>
      <p>Last updated: 2026</p>
      <p>
        Gentecx ("we", "our", "us") collects information you provide directly to us, such as when you fill out a
        contact form, apply for a job, or create a client account. This includes your name, email, phone number,
        company details, and any messages or files you submit.
      </p>
      <h2>How we use your information</h2>
      <p>
        We use the information we collect to respond to inquiries, deliver services you've engaged us for, process
        job applications, and improve our website and services. We do not sell your personal information.
      </p>
      <h2>Data storage and security</h2>
      <p>
        Client data is stored in Supabase (PostgreSQL) with row-level security so that each client can only access
        their own records. Sensitive credentials stored in the Credentials Vault are encrypted before storage.
      </p>
      <h2>Your rights</h2>
      <p>
        You may request access to, correction of, or deletion of your personal data at any time by contacting{" "}
        contact.gentecx@gmail.com.
      </p>
      <h2>Contact</h2>
      <p>Questions about this policy can be sent to contact.gentecx@gmail.com.</p>
    </article>
  );
}
