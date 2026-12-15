# Gentecx — Deploy Guide (Bangla)

Ei file e ache: (1) ki ki fix kora hoyeche, (2) step-by-step deploy korar niyom, (3) kono problem hole ki korben.

---

## ⚠️ Sobcheye gurutto purno — age eta korun

Apnar Supabase e already database thakle **shudhu notun file ta run korlei hobe**:

1. Supabase Dashboard → **SQL Editor** → **New query**
2. `supabase/migrations/0014_fixes_and_performance.sql` file er sob lekha copy kore paste korun
3. **Run** chapun → "Success" dekhabe

Eta bar bar run korleo kono somossya nai (idempotent).

Eta ki kore:
- Migration er AGE jara signup korechilo, tader missing profile/role thik kore (egulo chara oi user ra dashboard e dhukte parto na)
- Database e 16 ta index add kore → query fast hoy
- Security permission (RLS) fast kore
- Ekta security hole bondho kore (age client nije nijer package premium kore nite parto)

**Notun Supabase project hole:** `0001` theke `0014` porjonto sob file krome (order e) run korun, tarpor chaile `seed.sql`.

---

## Step-by-step Deploy (Vercel)

### 1. Supabase setup
1. supabase.com e project khulun. **Region: Singapore** (Bangladesh er jonno sobcheye fast).
2. Upore bola niyome migration run korun.
3. **Authentication → URL Configuration**:
   - Site URL: `https://apnar-domain.com`
   - Redirect URLs: `https://apnar-domain.com/auth/callback` (localhost diye test korle `http://localhost:3000/auth/callback` o add korun)
4. **Authentication → Providers → Email**:
   - "Confirm email" **ON** thakle: signup er por user email e link pabe, click korle onboarding e jabe.
   - **OFF** thakle: signup er por sorasori onboarding e chole jabe.
   - Note: Supabase er free email limit ghontay mattro koyekta. Real client er jonno **Authentication → SMTP Settings** e nijer SMTP (Resend/Gmail/Brevo) set korun, noile confirmation email na jete pare — eta "login hocche na" er ekta boro karon.

### 2. Environment variables (Vercel → Project → Settings → Environment Variables)

| Name | Kothay paben | Udahoron |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | `https://xxxx.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Same jaygay, "anon public" key | `eyJ...` |
| `SUPABASE_SERVICE_ROLE_KEY` | Same jaygay, "service_role" key (**gopon rakhun**) | `eyJ...` |
| `NEXT_PUBLIC_SITE_URL` | Apnar live URL, sheshe `/` chara | `https://gentecx.com` |
| `VAULT_ENCRYPTION_KEY` | Terminal e `openssl rand -hex 32` | 64 character |
| `NEXT_PUBLIC_CURRENCY` | Optional | `BDT` ba `USD` |

> Env variable change korle Vercel e **Redeploy** korte hobe — noile notun value kaj korbe na.
> `VAULT_ENCRYPTION_KEY` ekbar set korar por ar bodlaben na, bodlale purono saved password gulo ar khola jabe na.

### 3. Vercel e deploy
1. Code GitHub e push korun (`.env.local` push korben na — already `.gitignore` e ache).
2. vercel.com → Add New → Project → repository select → env variables add → **Deploy**.
3. `vercel.json` e region `sin1` (Singapore) deya ache. Apnar Supabase onno region e hole (jemon Mumbai) `bom1` likhun — **Vercel ar Supabase ek region e thakle website onek fast hoy.**

### 4. Prothom Admin account
1. Website e `/auth/signup` theke nijer email diye account khulun.
2. Supabase → SQL Editor e run korun:
```sql
update public.user_roles
set role = 'admin'
where user_id = (select id from auth.users where email = 'apnar@email.com');
```
3. Logout kore abar login korun → `/admin` e chole jaben.

---

## Ki ki fix kora hoyeche

### Client Dashboard & Admin Dashboard kaj korchilo na
- **Asol karon:** Server layout theke icon function Client Component e pathano hocchilo — Next.js e eta allowed na, tai `/dashboard` ar `/admin` er **proti ta page crash** korto. Fix kora hoyeche.
- Onboarding shesh na kora user dashboard e gele 15 ta page crash korto (`null.id`). Fix.

### Login / Signup
- Login er por role onujayi thik jaygay jay (admin → `/admin`, notun client → `/onboarding`, baki → `/dashboard`).
- Error message gulo bujhar moto ("Incorrect email or password", "Please confirm your email", "Account already exists")।
- `NEXT_PUBLIC_SITE_URL` na thakleo email link bhange na.
- **Password reset link puropuri bhanga chilo** — fix.
- Website field e `gentecx.com` (https chara) likhleo accept kore.
- Email link bhul/expire hole login page e clear message.

### Website slow chilo
- Proti page e Supabase e 3 gun beshi call hoto — ekhon ek request e ekbar.
- Middleware theke extra database query sorano hoyeche.
- Sob section e **loading skeleton** — click korle sathe sathe response dekhay.
- Database index + RLS optimization (0014).
- Vercel region Singapore.

### Admin e notun feature (age chilo na)
- **Projects:** create / edit / delete, progress bar, status filter.
- **Work Reports:** monthly report publish — metrics (Reach, Engagement ityadi), tasks, summary. Client chart soho dekhte pay.

### Notifications (age ekta o toiri hoto na)
Client notification pay: notun project/update, report ready, invoice, payment, package/service change, support reply.
Admin notification pay: notun ticket, client reply.
Click korle sothik page e jay, "Mark all read", proti 60 second e auto-refresh.

### Onnanno fix
- Onboarding er step 6 step 4 er data muche dito — fix. Signup er info diye form auto-fill.
- Dashboard theke password change korle logout hoye jeto ar form crash korto — fix; ekhon current password verify kore.
- Careers resume admin kholte parto na (private bucket) — ekhon secure signed link.
- Admin e service/blog edit korle public site e sathe sathe update.
- Invoice / payment / ticket e input validation; invoice fail hole khali invoice theke jay na.
- Notun package assign korle purono ta automatically "ended".
- Vault key na thakle crash er bodole clear message.
- Storage policy er uuid crash fix; sob migration bar bar run kora jay.
- Security headers add.

---

## Problem hole

| Somossya | Ki korben |
|---|---|
| Login e "Please confirm your email" | Email er link click korun, ba Supabase → Authentication → Users e user ke manually confirm korun |
| Email ashche na | Supabase → Authentication → SMTP Settings e nijer SMTP set korun |
| "The site isn't connected to its database yet" | Vercel e `NEXT_PUBLIC_SUPABASE_URL` / `ANON_KEY` set kore Redeploy |
| Email link e click korle "link is invalid" | Supabase Redirect URLs e `https://apnar-domain.com/auth/callback` ache kina dekhun |
| Login hoy kintu dashboard e dhoke na / onboarding error | `0014_fixes_and_performance.sql` run korun |
| Vault e "isn't configured" | `VAULT_ENCRYPTION_KEY` (64 hex) set kore Redeploy |
| Website ekhono slow | Vercel region ar Supabase region ek ache kina dekhun (`vercel.json`) |

## Local e chalate
```bash
npm install
cp .env.example .env.local   # tarpor value gulo boshan
npm run dev                  # http://localhost:3000
```
