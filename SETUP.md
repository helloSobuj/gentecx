# Setup Guide

Complete [SUPABASE_SETUP.md](./SUPABASE_SETUP.md) first — this guide assumes your Supabase project, migrations, and first admin account already exist.

## 1. Install dependencies

```bash
npm install
```

## 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in every value in `.env.local`:

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API (keep secret) |
| `NEXT_PUBLIC_SITE_URL` | `http://localhost:3000` for local dev |
| `VAULT_ENCRYPTION_KEY` | `openssl rand -hex 32` (see SUPABASE_SETUP.md step 8) |
| `RESEND_API_KEY`, `EMAIL_FROM` | Optional — only needed if you wire up transactional email |
| `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `META_CONVERSIONS_API_TOKEN` | Optional — these are fallback defaults; live values are read from Admin → Settings |

## 3. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000`.

## 4. Test the client flow

1. Go to `/auth/signup` and create an account.
2. Confirm the email (Supabase sends a real confirmation email if you've configured an email provider; in local Supabase dev, check the Supabase dashboard's Auth logs or your inbox).
3. Log in — you'll land on `/onboarding`. Complete the 6-step wizard.
4. You'll arrive at `/dashboard`. At this point most sections will be empty (no package, no projects) since nothing has been assigned yet — that's expected. Assigning things is an admin action (next step).

## 5. Test the admin flow

1. Promote your test account (or a second account) to `admin` following [SUPABASE_SETUP.md](./SUPABASE_SETUP.md#7-create-your-first-admin-account).
2. Log in with that account — you'll land on `/admin`.
3. From **Admin → Clients**, open your test client and use **Assign package** / **Assign service** to populate their dashboard.
4. From **Admin → Invoices**, create an invoice for that client with a couple of line items.
5. From **Admin → Payments**, record a payment against that invoice.
6. Log back in as the client to see the package, service, invoice, and payment now showing up in `/dashboard`.

## 6. Managing content from the admin panel

Everything under **Admin** writes directly to Supabase — there's no separate "publish" step beyond what's in each form:

- **Services / Packages / Team / Testimonials** — standard add/edit/delete. Toggle `status` to `inactive` to hide something from the public site without deleting it.
- **Blog** — content is entered as HTML in a textarea. Set status to `published` to make it live immediately (or `draft` to keep it hidden). See the README for notes on swapping in a rich text editor.
- **Case Studies** — the "headline metrics" field takes one `Label: Value` pair per line (e.g. `Leads: +120%`) and renders as the highlighted stats on the card and detail page.
- **Careers** — create a job with status `published` to make it visible on `/careers`. Applications come in automatically to **Admin → Job Applications**, where you can move candidates through the pipeline (Applied → Screening → Shortlisted → Interview → Final Review → Selected/Rejected) and download resumes.
- **Contact Messages / Leads** — every public contact form submission creates both a contact message and a lead. Leads have their own pipeline status (New → Contacted → Qualified → Proposal → Negotiation → Won/Lost).
- **Support Tickets** — clients start these from their dashboard; replying from the admin side flips the ticket to "waiting for client," and vice versa.
- **Media Library** — general-purpose file storage/upload for anything you need a public URL for (e.g. to paste into a blog post's featured image field, which currently accepts a URL — wire the media picker in if you want that to be a proper file picker later).
- **Settings** — company contact info, social links, the Google Maps embed on `/contact`, and analytics IDs (GA4, GTM, Meta Pixel) all live here, editable without a code change.

## 7. Building for production

```bash
npm run build
npm run start
```

`npm run build` also runs the TypeScript compiler; fix any errors it reports before deploying.

## Troubleshooting

- **"Missing NEXT_PUBLIC_SUPABASE_URL..."** — you haven't created `.env.local`, or forgot to restart `npm run dev` after editing it.
- **Signup succeeds but no profile/role appears** — check that migration `0011_functions_triggers.sql` ran successfully; it creates the `handle_new_user()` trigger that provisions `profiles` and `user_roles` automatically.
- **A client can see another client's data** — this should be impossible if RLS is enabled correctly. Re-run `0012_rls_policies.sql` and confirm RLS is "Enabled" (not just policies present) on every table in Supabase → Authentication → Policies.
- **Vault "Reveal" throws a decryption error** — `VAULT_ENCRYPTION_KEY` has changed since the secret was created, or isn't exactly 64 hex characters. This key cannot be recovered if lost.
