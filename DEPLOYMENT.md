# Deployment Guide

## 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Gentecx platform"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

`.env.local` is already excluded via `.gitignore` — never commit it.

## 2. Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and click **Add New → Project**.
2. Import your GitHub repository.
3. Vercel will auto-detect Next.js — leave the build settings as default (`next build`).
4. Before deploying, add every environment variable from your `.env.local` under **Environment Variables**:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `NEXT_PUBLIC_SITE_URL` → set this to your real Vercel URL (e.g. `https://gentecx.vercel.app`, or your custom domain once attached)
   - `VAULT_ENCRYPTION_KEY`
   - Optional: `RESEND_API_KEY`, `EMAIL_FROM`, analytics IDs
5. Click **Deploy**.

## 3. Update Supabase redirect URLs

Once you have your production URL, go back to Supabase → **Authentication → URL Configuration** and add:
- Site URL: `https://your-production-domain.com`
- Redirect URLs: `https://your-production-domain.com/auth/callback`

Without this, email confirmation and password reset links will redirect to the wrong place.

## 4. Connect a custom domain

In Vercel: **Project Settings → Domains → Add**. Follow Vercel's instructions to point your domain's DNS (usually an `A` record or `CNAME`) at Vercel. SSL is provisioned automatically.

After adding a custom domain, update `NEXT_PUBLIC_SITE_URL` in Vercel's environment variables to match, and repeat step 3 in Supabase with the new domain.

## 5. Updating the site after deployment

Any push to your `main` branch (or whichever branch Vercel is tracking) triggers an automatic redeploy. For content changes (blog posts, services, team members, etc.), no redeploy is needed at all — those are edited live through `/admin` and read directly from Supabase.

## 6. Database changes after launch

If you need to add a new migration later:

1. Create a new file in `supabase/migrations/` with the next number (e.g. `0014_your_change.sql`).
2. Run it against your production Supabase project (SQL Editor or `supabase db push`).
3. Never edit an already-applied migration file — always add a new one, so your migration history stays an accurate record of what's been run.

## 7. Monitoring

- **Vercel** — Deployment logs and runtime function logs are under your project's **Deployments** and **Logs** tabs.
- **Supabase** — Database logs, Auth logs, and Storage logs are each under their respective sections in the dashboard. **Admin → Audit Logs** in the app itself tracks sensitive in-app actions (client changes, credential access, content edits).
