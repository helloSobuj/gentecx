# Supabase Setup

Do this before running the app locally or deploying it.

## 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Choose a strong database password and save it somewhere safe.
3. Wait for the project to finish provisioning (a couple of minutes).

## 2. Get your API keys

In your Supabase project: **Project Settings → API**.

You'll need three values for later:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role key** → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret — never put it in a `NEXT_PUBLIC_` variable or ship it to the browser)

## 3. Run the database migrations

The SQL files in `supabase/migrations/` are numbered and must be run **in order**. Two ways to do this:

### Option A — Supabase Dashboard (simplest, no CLI needed)

1. Open your project → **SQL Editor**.
2. Open each file in `supabase/migrations/` in numeric order (`0001_...` through `0014_...`), paste its contents into a new query, and run it.
3. Confirm each one succeeds before moving to the next — later files depend on tables created by earlier ones.

### Option B — Supabase CLI

```bash
npm install -g supabase
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

`supabase db push` applies every file in `supabase/migrations/` in order automatically.

## 4. (Optional) Load demo content

`supabase/seed.sql` adds sample services, packages, team members, testimonials, a blog post, a case study, and a job listing so the site isn't empty on first run. It's clearly marked as demo content and safe to skip or delete later.

Run it the same way as the migrations (SQL Editor, or `supabase db execute -f supabase/seed.sql` with the CLI) — **after** all 13 migrations have been applied.

## 5. Verify Storage buckets were created

Migration `0013_storage_buckets.sql` creates six buckets: `avatars`, `business-logos`, `media`, `resumes`, `project-files`, `documents`. Check **Storage** in your dashboard to confirm they exist with the right public/private settings:

| Bucket | Public | Purpose |
|---|---|---|
| `avatars` | Yes | User profile photos |
| `business-logos` | Yes | Client business logos |
| `media` | Yes | CMS images (blog, team, etc.) |
| `resumes` | No | Job application resumes — staff/admin only |
| `project-files` | No | Files shared on a project — scoped to that business |
| `documents` | No | General client documents — scoped to that business |

## 6. Configure Authentication

In **Authentication → Providers**, email/password is enabled by default — that's all this app uses out of the box.

In **Authentication → URL Configuration**, set:
- **Site URL**: your production URL (or `http://localhost:3000` for local dev)
- **Redirect URLs**: add both `http://localhost:3000/auth/callback` and `https://your-production-domain.com/auth/callback`

This is required for email confirmation links and password reset links to redirect correctly.

## 7. Create your first admin account

New signups always get the `client` role automatically (see the `handle_new_user()` trigger in `0011_functions_triggers.sql`). To promote someone to admin:

1. Sign up normally through `/auth/signup` with the email you want to be an admin.
2. Confirm the email (check inbox for the confirmation link).
3. In the Supabase Dashboard, go to **SQL Editor** and run:

```sql
update public.user_roles
set role = 'admin'
where user_id = (select id from auth.users where email = 'you@example.com');
```

4. Log in — you'll now be redirected to `/admin` instead of the client onboarding flow.

Staff accounts work the same way, just set `role = 'staff'` instead.

## 8. Generate a vault encryption key

The Credentials Vault encrypts secrets with AES-256-GCM before they're stored. Generate a key:

```bash
openssl rand -hex 32
```

Put the output in `VAULT_ENCRYPTION_KEY` in your `.env.local` (and in Vercel's environment variables for production). **Losing or rotating this key makes previously-stored vault secrets unreadable** — treat it like a password, back it up securely, and never commit it.

You're now ready to follow [SETUP.md](./SETUP.md) to run the app.
